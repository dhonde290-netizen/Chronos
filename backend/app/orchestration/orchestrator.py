"""
Master Investigation Orchestrator Module for Project CHRONOS.
Enhanced with full PostgreSQL/SQLite persistence via SQLAlchemy async repositories.

Ingestion pipeline:
1. Polymorphic Evidence Validation
2. Bitstream Cryptographic Hashing
3. AES-256-GCM Vault Commit (WORM Storage)
4. Persist to database via EvidenceRepository
5. Initial Chain of Custody Logging to CustodyTransferORM
6. K-Way Timeline Min-Heap Ingestion (in-memory, fast)
7. Heterogeneous Temporal Crime Graph Construction (in-memory)
8. Merkle-DAG Root Recalculation -> Persist updated root to CaseORM
9. Real-Time EventBus Notification Dispatch
"""
import uuid
import base64
import math
from enum import Enum
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.domain import BaseEvidence, Case, CaseStatusEnum, IncidentTypeEnum, CustodyStateEnum
from backend.app.dsa import (
    HeteroTemporalGraph,
    MerkleDAG,
    MinHeap,
    TimelineEvent,
    Trie,
    DisjointSetUnion,
)
from backend.app.security import EncryptedVault
from backend.app.orchestration.event_bus import AsyncEventBus, EventMessage, EventTopic
from backend.app.db.models import CaseORM, EvidenceORM, TimelineEventORM, CustodyTransferORM
from backend.app.db.repositories import CaseRepository, EvidenceRepository


class MasterOrchestrator:
    """
    Central Forensic Engine coordinating all sub-systems.
    Combines in-memory DSA engines for speed with durable database persistence.
    """

    def __init__(
        self,
        event_bus: Optional[AsyncEventBus] = None,
        vault: Optional[EncryptedVault] = None,
    ) -> None:
        self.event_bus: AsyncEventBus = event_bus or AsyncEventBus()
        self.vault: EncryptedVault = vault or EncryptedVault()

        # In-memory DSA state (rebuilt from DB on startup)
        self.cases: dict[str, Case] = {}
        self.timeline_heap: MinHeap[TimelineEvent] = MinHeap()
        self.timeline_events: list[TimelineEvent] = []
        self.crime_graph: HeteroTemporalGraph = HeteroTemporalGraph()
        self.merkle_dag: MerkleDAG = MerkleDAG()
        self.serial_trie: Trie = Trie(case_insensitive=True)
        self.alias_dsu: DisjointSetUnion = DisjointSetUnion()

    # ------------------------------------------------------------------
    # Case Registration (persisted + in-memory)
    # ------------------------------------------------------------------
    def register_case(self, case: Case) -> None:
        """Register a case in the in-memory cache only (no DB session available here)."""
        self.cases[case.case_number] = case
        self.crime_graph.add_node(
            node_id=f"case:{case.case_number}",
            label=f"Case: {case.case_number}",
            node_type="CRIMINAL_CASE",
            properties=case.to_dict(),
        )

    async def register_case_db(self, case: Case, db: AsyncSession) -> CaseORM:
        """Register a case in both in-memory cache and the database."""
        self.register_case(case)
        repo = CaseRepository(db)
        case_orm = CaseORM(
            id=str(case.id),
            case_number=case.case_number,
            title=case.title,
            incident_type=case.incident_type.value,
            description=case.description,
            status=case.status.value,
            lead_investigator_id=case.lead_investigator_id,
            assigned_team=case.assigned_team,
            case_metadata=case.metadata,
            incident_location=case.incident_location,
            incident_datetime=case.incident_datetime,
        )
        return await repo.create(case_orm)

    # ------------------------------------------------------------------
    # Evidence Ingestion (persisted + in-memory DSA)
    # ------------------------------------------------------------------
    async def ingest_evidence(
        self,
        evidence: BaseEvidence,
        raw_file_bytes: Optional[bytes] = None,
        db: Optional[AsyncSession] = None,
    ) -> dict[str, Any]:
        """
        Executes the complete ingestion pipeline for one piece of evidence.
        When `db` is provided, persists to the database. Otherwise operates in-memory only
        (used by legacy tests without a DB session).
        """
        # 1. Statutory Admissibility
        is_admissible, rationale = evidence.validate_admissibility()
        if not is_admissible:
            raise ValueError(f"Evidence Inadmissible: {rationale}")

        # 2. Case attachment (in-memory)
        case_found: Optional[Case] = None
        for c in self.cases.values():
            if c.id == evidence.case_id:
                case_found = c
                break
        if case_found:
            case_found.attach_evidence(evidence)

        # 3. WORM Vault storage
        vault_path: Optional[str] = None
        if raw_file_bytes:
            case_num = case_found.case_number if case_found else str(evidence.case_id)
            target_path, _ = self.vault.store_evidence_file(
                file_bytes=raw_file_bytes,
                evidence_tag=evidence.evidence_tag,
                case_id=case_num,
            )
            vault_path = str(target_path)

        # 4. Timeline Event -> Min-Heap
        event_dict = evidence.get_timeline_event()
        t_event = TimelineEvent(
            event_id=event_dict["event_id"],
            timestamp_epoch=event_dict["epoch_timestamp"],
            event_type=event_dict["event_type"],
            title=event_dict["title"],
            description=event_dict["description"],
            source_ref=event_dict["source_ref"],
            location=event_dict.get("location"),
            sha256_hash=evidence.sha256_hash,
        )
        self.timeline_heap.push(t_event)
        self.timeline_events.append(t_event)
        self.timeline_events.sort()

        # 5. Crime Graph construction
        nodes, edges = evidence.to_graph_nodes_and_edges()
        for node in nodes:
            self.crime_graph.add_node(
                node_id=node["id"],
                label=node["label"],
                node_type=node["type"],
                properties=node.get("properties"),
            )
        for edge in edges:
            self.crime_graph.add_edge(
                source=edge["source"],
                target=edge["target"],
                edge_type=edge["type"],
                timestamp_epoch=edge.get("timestamp_sec") or edge.get("epoch_timestamp"),
                weight=edge.get("weight", 1.0),
                confidence=edge.get("confidence", 1.0),
            )
        if case_found:
            first_node_id = nodes[0]["id"] if nodes else f"evidence:{evidence.id}"
            self.crime_graph.add_edge(
                source=f"case:{case_found.case_number}",
                target=first_node_id,
                edge_type="CONTAINS_EVIDENCE",
                timestamp_epoch=evidence.collected_at.timestamp(),
            )

        # 6. Serial Trie indexing
        if hasattr(evidence, "serial_number") and getattr(evidence, "serial_number"):
            self.serial_trie.insert(
                getattr(evidence, "serial_number"),
                {"evidence_tag": evidence.evidence_tag, "type": evidence.evidence_type.value},
            )

        # 7. Merkle-DAG root recalculation
        all_hashes = [e.sha256_hash for e in self.timeline_events]
        new_merkle_root = self.merkle_dag.build_tree(all_hashes)
        if case_found and new_merkle_root:
            case_found.merkle_root_hash = new_merkle_root

        # 8. DATABASE PERSISTENCE (when session available)
        if db is not None:
            ev_repo = EvidenceRepository(db)
            case_repo = CaseRepository(db)

            # Persist evidence record
            extra = self._extract_extra_metadata(evidence)
            evidence_orm = EvidenceORM(
                id=str(evidence.id),
                evidence_tag=evidence.evidence_tag,
                case_id=str(evidence.case_id),
                evidence_type=evidence.evidence_type.value,
                description=evidence.description,
                collected_by=evidence.collected_by,
                collected_at=evidence.collected_at,
                gps_latitude=evidence.gps_latitude,
                gps_longitude=evidence.gps_longitude,
                sha256_hash=evidence.sha256_hash,
                sha3_256_hash=getattr(evidence, "sha3_256_hash", None),
                storage_location=evidence.storage_location,
                vault_path=vault_path,
                custody_state=evidence.custody_state.value,
                tamper_seal_broken=evidence.tamper_seal_broken,
                tamper_bag_barcode=getattr(evidence, "tamper_bag_barcode", None),
                extra_metadata=extra,
            )
            await ev_repo.create(evidence_orm)

            # Persist initial custody transfer record
            initial_tr = CustodyTransferORM(
                id=str(uuid.uuid4()),
                evidence_id=str(evidence.id),
                case_id=str(evidence.case_id),
                from_state="ORIGIN_SCENE",
                to_state=evidence.custody_state.value,
                transferred_by=evidence.collected_by,
                transferred_at=evidence.collected_at,
                destination=f"Field Collection Point ({evidence.gps_latitude:.4f}, {evidence.gps_longitude:.4f})" if (evidence.gps_latitude or evidence.gps_longitude) else "Crime Scene Intake Point",
                ecdsa_signature=f"INIT-SIG-{evidence.sha256_hash[:16]}",
                notes=f"Initial evidentiary intake of tag [{evidence.evidence_tag}]",
            )
            await ev_repo.log_custody_transfer(initial_tr)

            # Persist timeline event
            tl_orm = TimelineEventORM(
                case_id=str(evidence.case_id),
                event_id=t_event.event_id,
                timestamp_epoch=t_event.timestamp_epoch,
                event_type=t_event.event_type,
                title=t_event.title,
                description=t_event.description,
                source_ref=t_event.source_ref,
                sha256_hash=t_event.sha256_hash,
                location=t_event.location,
                confidence=t_event.confidence,
            )
            await ev_repo.create_timeline_event(tl_orm)

            # Update case merkle root in DB
            if case_found and new_merkle_root:
                await case_repo.update_merkle_root(case_found.case_number, new_merkle_root)

        # 9. EventBus broadcast
        await self.event_bus.publish(EventMessage(
            topic=EventTopic.EVIDENCE_INGESTED,
            case_id=case_found.case_number if case_found else str(evidence.case_id),
            payload={
                "evidence_id": str(evidence.id),
                "evidence_tag": evidence.evidence_tag,
                "evidence_type": evidence.evidence_type.value,
                "merkle_root": new_merkle_root,
                "vault_path": vault_path,
                "persisted_to_db": db is not None,
            },
        ))

        return {
            "evidence_id": str(evidence.id),
            "evidence_tag": evidence.evidence_tag,
            "sha256_hash": evidence.sha256_hash,
            "merkle_root": new_merkle_root,
            "vault_path": vault_path,
            "graph_nodes_count": self.crime_graph.get_node_count(),
            "timeline_events_count": len(self.timeline_events),
            "persisted_to_db": db is not None,
        }

    # ------------------------------------------------------------------
    # Chain of Custody Transfer (DB + In-Memory)
    # ------------------------------------------------------------------
    async def transfer_evidence_custody(
        self,
        evidence_tag: str,
        to_state: str,
        transferred_by: str,
        destination: Optional[str] = None,
        notes: Optional[str] = None,
        ecdsa_signature: Optional[str] = None,
        court_order_reference: Optional[str] = None,
        db: Optional[AsyncSession] = None,
    ) -> dict[str, Any]:
        """
        Executes a chain-of-custody transfer for an evidence item,
        updating in-memory state and persisting to PostgreSQL/SQLite.
        """
        evidence_obj: Optional[BaseEvidence] = None
        case_found: Optional[Case] = None

        for c in self.cases.values():
            if evidence_tag in c.evidence_catalog:
                evidence_obj = c.evidence_catalog[evidence_tag]
                case_found = c
                break

        from_state_val = evidence_obj.custody_state.value if evidence_obj else "UNKNOWN"
        evidence_id_str = str(evidence_obj.id) if evidence_obj else None
        case_id_str = str(case_found.id) if case_found else None
        sha_val = evidence_obj.sha256_hash if evidence_obj else None

        if db is not None:
            ev_repo = EvidenceRepository(db)
            ev_orm = await ev_repo.get_by_tag(evidence_tag)
            if not ev_orm:
                raise ValueError(f"Evidence tag '{evidence_tag}' not found in database.")

            evidence_id_str = ev_orm.id
            case_id_str = ev_orm.case_id
            from_state_val = ev_orm.custody_state
            sha_val = ev_orm.sha256_hash

            # Update custody state in DB
            await ev_repo.update_custody_state(ev_orm.id, to_state)

            # Log custody transfer in DB
            tr_record = CustodyTransferORM(
                id=str(uuid.uuid4()),
                evidence_id=ev_orm.id,
                case_id=ev_orm.case_id,
                from_state=from_state_val,
                to_state=to_state,
                transferred_by=transferred_by,
                transferred_at=datetime.now(timezone.utc),
                destination=destination,
                court_order_reference=court_order_reference,
                ecdsa_signature=ecdsa_signature or f"SIG-TRANS-{uuid.uuid4().hex[:12]}",
                notes=notes,
            )
            await ev_repo.log_custody_transfer(tr_record)

            # Create timeline event in DB
            now_dt = datetime.now(timezone.utc)
            tl_evt = TimelineEventORM(
                case_id=ev_orm.case_id,
                event_id=f"CUSTODY-{uuid.uuid4().hex[:8].upper()}",
                timestamp_epoch=now_dt.timestamp(),
                event_type="CUSTODIAL_TRANSFER",
                title=f"Custody Transfer: {evidence_tag} -> {to_state}",
                description=f"Transferred from {from_state_val} to {to_state} by {transferred_by}. Destination: {destination or 'N/A'}",
                source_ref=evidence_tag,
                sha256_hash=sha_val,
                location={"destination": destination} if destination else {},
                confidence=1.0,
            )
            await ev_repo.create_timeline_event(tl_evt)

        # Update in-memory state if loaded
        if evidence_obj:
            try:
                target_enum = CustodyStateEnum(to_state)
                evidence_obj.transition_state(target_enum)
            except Exception:
                pass

        # Update crime graph
        self.crime_graph.add_edge(
            source=f"evidence:{evidence_tag}",
            target=f"officer:{transferred_by}",
            edge_type="TRANSFERRED_TO",
            timestamp_epoch=datetime.now(timezone.utc).timestamp(),
        )

        # Broadcast EventBus
        await self.event_bus.publish(EventMessage(
            topic=EventTopic.CUSTODY_TRANSFERRED,
            case_id=case_found.case_number if case_found else (case_id_str or "UNKNOWN"),
            payload={
                "evidence_tag": evidence_tag,
                "from_state": from_state_val,
                "to_state": to_state,
                "transferred_by": transferred_by,
                "destination": destination,
            },
        ))

        return {
            "status": "CUSTODY_TRANSFERRED",
            "evidence_tag": evidence_tag,
            "from_state": from_state_val,
            "to_state": to_state,
            "transferred_by": transferred_by,
            "destination": destination,
        }

    def _extract_extra_metadata(self, evidence: BaseEvidence) -> dict[str, Any]:
        """Capture every domain-specific field in a JSON-safe representation."""
        base_fields = {
            "id", "case_id", "evidence_tag", "description", "evidence_type",
            "collected_by", "collected_at", "gps_latitude", "gps_longitude",
            "custody_state", "tamper_seal_broken", "storage_location", "metadata",
            "sha256_hash",
        }
        extra = {
            "metadata": self._to_json_safe(evidence.metadata),
            "storage_location": evidence.storage_location,
        }
        for name, value in vars(evidence).items():
            if name not in base_fields and not name.startswith("_"):
                extra[name] = self._to_json_safe(value)
        return extra

    @classmethod
    def _to_json_safe(cls, value: Any) -> Any:
        if value is None or isinstance(value, (str, int, bool)):
            return value
        if isinstance(value, float):
            return value if math.isfinite(value) else str(value)
        if isinstance(value, Enum):
            return value.value
        if isinstance(value, datetime):
            return value.isoformat()
        if isinstance(value, Path):
            return str(value)
        if isinstance(value, bytes):
            return {"encoding": "base64", "data": base64.b64encode(value).decode("ascii")}
        if isinstance(value, dict):
            return {str(key): cls._to_json_safe(item) for key, item in value.items()}
        if isinstance(value, (list, tuple, set)):
            return [cls._to_json_safe(item) for item in value]
        if hasattr(value, "to_dict") and callable(value.to_dict):
            return cls._to_json_safe(value.to_dict())
        if hasattr(value, "tolist") and callable(value.tolist):
            return cls._to_json_safe(value.tolist())
        if hasattr(value, "item") and callable(value.item):
            return cls._to_json_safe(value.item())
        if hasattr(value, "__dict__"):
            return {
                key: cls._to_json_safe(item)
                for key, item in vars(value).items()
                if not key.startswith("_")
            }
        return str(value)

    # ------------------------------------------------------------------
    # Query Helpers
    # ------------------------------------------------------------------
    def get_unified_timeline(self) -> list[dict[str, Any]]:
        return [e.to_dict() for e in self.timeline_events]

    def get_merkle_audit_proof_for_evidence(self, evidence_hash: str) -> Optional[list[dict[str, str]]]:
        return self.merkle_dag.get_audit_proof(evidence_hash)

    async def rebuild_from_db(self, db: AsyncSession) -> None:
        """
        Loads all cases and evidence from the database back into in-memory DSA structures.
        Called on application startup to restore state after a restart.
        """
        case_repo = CaseRepository(db)
        ev_repo = EvidenceRepository(db)

        # Restore cases
        db_cases = await case_repo.list_all()
        for db_case in db_cases:
            assigned_team = db_case.assigned_team or [db_case.lead_investigator_id]
            if not db_case.assigned_team:
                db_case.assigned_team = assigned_team
            try:
                inc_type = IncidentTypeEnum(db_case.incident_type)
            except Exception:
                inc_type = IncidentTypeEnum.OTHER

            try:
                case_uuid = uuid.UUID(db_case.id)
            except (ValueError, TypeError):
                case_uuid = uuid.uuid5(uuid.NAMESPACE_DNS, str(db_case.id))

            case = Case(
                id=case_uuid,
                case_number=db_case.case_number,
                title=db_case.title,
                incident_type=inc_type,
                description=db_case.description or "",
                lead_investigator_id=db_case.lead_investigator_id,
                incident_location=db_case.incident_location or {},
                assigned_team=assigned_team,
                status=(
                    CaseStatusEnum.SEALED_FOR_COURT
                    if str(db_case.status).upper() in {"COURT_SEALED", "SEALED_FOR_COURT"}
                    else (
                        CaseStatusEnum(db_case.status)
                        if db_case.status in CaseStatusEnum._value2member_map_
                        else CaseStatusEnum.OPEN
                    )
                ),
                created_at=db_case.created_at,
                incident_datetime=db_case.incident_datetime,
                merkle_root_hash=db_case.merkle_root_hash,
                court_attestation_signature=db_case.court_attestation_signature,
                metadata=db_case.case_metadata or {},
            )
            case.is_court_sealed = db_case.is_court_sealed
            self.cases[case.case_number] = case
            self.crime_graph.add_node(
                node_id=f"case:{case.case_number}",
                label=f"Case: {case.case_number}",
                node_type="CRIMINAL_CASE",
                properties=db_case.to_dict(),
            )

            # Restore evidence items for this case into graph & trie
            case_items = await ev_repo.list_by_case(db_case.id)
            for ev in case_items:
                self.crime_graph.add_node(
                    node_id=f"evidence:{ev.evidence_tag}",
                    label=f"[{ev.evidence_type}] {ev.evidence_tag}",
                    node_type="EVIDENCE",
                    properties=ev.to_dict(),
                )
                self.crime_graph.add_edge(
                    source=f"case:{case.case_number}",
                    target=f"evidence:{ev.evidence_tag}",
                    edge_type="CONTAINS_EVIDENCE",
                    timestamp_epoch=ev.collected_at.timestamp() if ev.collected_at else 0.0,
                )
                extra = ev.extra_metadata or {}
                if extra.get("serial_number"):
                    self.serial_trie.insert(
                        extra["serial_number"],
                        {"evidence_tag": ev.evidence_tag, "type": ev.evidence_type},
                    )

        # Restore timeline events into Min-Heap
        all_events = await ev_repo.list_all_timeline_events()
        for ev_orm in all_events:
            t_event = TimelineEvent(
                event_id=ev_orm.event_id,
                timestamp_epoch=ev_orm.timestamp_epoch,
                event_type=ev_orm.event_type,
                title=ev_orm.title,
                description=ev_orm.description,
                source_ref=ev_orm.source_ref or "",
                location=ev_orm.location or {},
                sha256_hash=ev_orm.sha256_hash or "",
            )
            self.timeline_heap.push(t_event)
            self.timeline_events.append(t_event)
        self.timeline_events.sort()

        # Rebuild Merkle root from restored hashes
        if self.timeline_events:
            self.merkle_dag.build_tree([e.sha256_hash for e in self.timeline_events])
