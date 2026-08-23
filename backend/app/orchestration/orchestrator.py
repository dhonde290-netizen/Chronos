"""
Master Investigation Orchestrator Module for Project CHRONOS.
Enhanced with full PostgreSQL/SQLite persistence via SQLAlchemy async repositories.

Ingestion pipeline:
1. Polymorphic Evidence Validation
2. Bitstream Cryptographic Hashing
3. AES-256-GCM Vault Commit (WORM Storage)
4. Persist to database via EvidenceRepository
5. K-Way Timeline Min-Heap Ingestion (in-memory, fast)
6. Heterogeneous Temporal Crime Graph Construction (in-memory)
7. Merkle-DAG Root Recalculation → Persist updated root to CaseORM
8. Real-Time EventBus Notification Dispatch
"""
import uuid
from datetime import datetime, timezone
from typing import Any, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.domain import BaseEvidence, Case, CaseStatusEnum, IncidentTypeEnum
from backend.app.dsa import (
    HeteroTemporalGraph,
    MerkleDAG,
    MinHeap,
    TimelineEvent,
    Trie,
    DisjointSetUnion,
)
from backend.app.security import BitstreamHasher, EncryptedVault
from backend.app.orchestration.event_bus import AsyncEventBus, EventMessage, EventTopic
from backend.app.db.models import CaseORM, EvidenceORM, TimelineEventORM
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

        # 4. Timeline Event → Min-Heap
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
                vault_path=vault_path,
                custody_state=evidence.custody_state.value,
                tamper_seal_broken=evidence.tamper_seal_broken,
                tamper_bag_barcode=getattr(evidence, "tamper_bag_barcode", None),
                extra_metadata=extra,
            )
            await ev_repo.create(evidence_orm)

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

    def _extract_extra_metadata(self, evidence: BaseEvidence) -> dict:
        """Extracts type-specific fields into a JSON-serializable dict."""
        extra = {}
        for attr in [
            "weapon_type", "caliber", "serial_number", "registered_owner",
            "firing_pin_signature", "ballistics_match_score",
            "sample_type", "donor_classification", "codis_match_id",
            "cold_chain_temp_celsius", "str_marker_profile",
            "camera_id", "duration_seconds",
        ]:
            val = getattr(evidence, attr, None)
            if val is not None:
                extra[attr] = val.value if hasattr(val, "value") else val
        return extra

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
        from backend.app.domain import (
            CaseStatusEnum, IncidentTypeEnum, CustodyStateEnum,
            WeaponEvidence, WeaponTypeEnum,
            BiologicalEvidence, BiologicalSampleTypeEnum, DonorClassificationEnum,
            CCTVVideoEvidence,
        )
        case_repo = CaseRepository(db)
        ev_repo = EvidenceRepository(db)

        # Restore cases
        db_cases = await case_repo.list_all()
        for db_case in db_cases:
            case = Case(
                id=uuid.UUID(db_case.id),
                case_number=db_case.case_number,
                title=db_case.title,
                incident_type=IncidentTypeEnum(db_case.incident_type),
                description=db_case.description or "",
                lead_investigator_id=db_case.lead_investigator_id,
                incident_location=db_case.incident_location or {},
                incident_datetime=db_case.incident_datetime,
            )
            case.merkle_root_hash = db_case.merkle_root_hash
            self.cases[case.case_number] = case
            self.crime_graph.add_node(
                node_id=f"case:{case.case_number}",
                label=f"Case: {case.case_number}",
                node_type="CRIMINAL_CASE",
                properties=db_case.to_dict(),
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
                source_ref=ev_orm.source_ref,
                location=ev_orm.location,
                sha256_hash=ev_orm.sha256_hash or "",
            )
            self.timeline_heap.push(t_event)
            self.timeline_events.append(t_event)
        self.timeline_events.sort()

        # Rebuild Merkle root from restored hashes
        if self.timeline_events:
            self.merkle_dag.build_tree([e.sha256_hash for e in self.timeline_events])
