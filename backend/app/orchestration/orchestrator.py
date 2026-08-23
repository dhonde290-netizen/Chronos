"""
Master Investigation Orchestrator Module for Project CHRONOS.
Orchestrates the entire multi-modal evidence ingestion lifecycle:
1. Polymorphic Evidence Validation
2. Bitstream Cryptographic Hashing
3. AES-256-GCM Vault Commit (WORM Storage)
4. K-Way Timeline Min-Heap Ingestion
5. Heterogeneous Temporal Crime Graph (HT-FG) Construction
6. Merkle-DAG Root Recalculation & Inclusion Proof Generation
7. Real-Time EventBus Notification Dispatch
"""
from typing import Any, Optional
from uuid import UUID
from backend.app.domain import BaseEvidence, Case, CaseStatusEnum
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


class MasterOrchestrator:
    """
    Central Forensic Engine coordinating all sub-systems.
    """

    def __init__(
        self,
        event_bus: Optional[AsyncEventBus] = None,
        vault: Optional[EncryptedVault] = None,
    ) -> None:
        self.event_bus: AsyncEventBus = event_bus or AsyncEventBus()
        self.vault: EncryptedVault = vault or EncryptedVault()

        # In-memory DSA state
        self.cases: dict[str, Case] = {}
        self.timeline_heap: MinHeap[TimelineEvent] = MinHeap()
        self.timeline_events: list[TimelineEvent] = []
        self.crime_graph: HeteroTemporalGraph = HeteroTemporalGraph()
        self.merkle_dag: MerkleDAG = MerkleDAG()
        self.serial_trie: Trie = Trie(case_insensitive=True)
        self.alias_dsu: DisjointSetUnion = DisjointSetUnion()

    def register_case(self, case: Case) -> None:
        self.cases[case.case_number] = case
        self.crime_graph.add_node(
            node_id=f"case:{case.case_number}",
            label=f"Case: {case.case_number}",
            node_type="CRIMINAL_CASE",
            properties=case.to_dict(),
        )

    async def ingest_evidence(
        self,
        evidence: BaseEvidence,
        raw_file_bytes: Optional[bytes] = None,
    ) -> dict[str, Any]:
        """
        Executes complete ingestion pipeline for a single piece of evidence.
        """
        # 1. Statutory Admissibility Verification
        is_admissible, rationale = evidence.validate_admissibility()
        if not is_admissible:
            raise ValueError(f"Evidence Inadmissible: {rationale}")

        # 2. Case Attachment
        case_found = None
        for c in self.cases.values():
            if c.id == evidence.case_id:
                case_found = c
                break

        if case_found:
            case_found.attach_evidence(evidence)

        # 3. Vault & WORM storage (if physical binary data provided)
        vault_path = None
        if raw_file_bytes:
            case_num = case_found.case_number if case_found else str(evidence.case_id)
            target_path, computed_hash = self.vault.store_evidence_file(
                file_bytes=raw_file_bytes,
                evidence_tag=evidence.evidence_tag,
                case_id=case_num,
            )
            vault_path = str(target_path)

        # 4. Timeline Event Ingestion into Min-Heap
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
        self.timeline_events.sort()  # Keep sorted chronological list

        # 5. Populate Heterogeneous Temporal Graph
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

        # Connect evidence to Case node
        if case_found:
            self.crime_graph.add_edge(
                source=f"case:{case_found.case_number}",
                target=f"evidence:{evidence.id}" if f"evidence:{evidence.id}" in self.crime_graph.nodes else nodes[0]["id"],
                edge_type="CONTAINS_EVIDENCE",
                timestamp_epoch=evidence.collected_at.timestamp(),
            )

        # 6. Serial Number Indexing in Trie (if applicable)
        if hasattr(evidence, "serial_number") and getattr(evidence, "serial_number"):
            serial = getattr(evidence, "serial_number")
            self.serial_trie.insert(serial, {"evidence_tag": evidence.evidence_tag, "type": evidence.evidence_type.value})

        # 7. Recalculate Merkle Tree Root Hash
        all_hashes = [e.sha256_hash for e in self.timeline_events]
        new_merkle_root = self.merkle_dag.build_tree(all_hashes)

        if case_found and new_merkle_root:
            case_found.merkle_root_hash = new_merkle_root

        # 8. Publish Real-time Event to EventBus
        event_msg = EventMessage(
            topic=EventTopic.EVIDENCE_INGESTED,
            case_id=case_found.case_number if case_found else str(evidence.case_id),
            payload={
                "evidence_id": str(evidence.id),
                "evidence_tag": evidence.evidence_tag,
                "evidence_type": evidence.evidence_type.value,
                "merkle_root": new_merkle_root,
                "vault_path": vault_path,
            },
        )
        await self.event_bus.publish(event_msg)

        return {
            "evidence_id": str(evidence.id),
            "evidence_tag": evidence.evidence_tag,
            "sha256_hash": evidence.sha256_hash,
            "merkle_root": new_merkle_root,
            "vault_path": vault_path,
            "graph_nodes_count": self.crime_graph.get_node_count(),
            "timeline_events_count": len(self.timeline_events),
        }

    def get_unified_timeline(self) -> list[dict[str, Any]]:
        return [e.to_dict() for e in self.timeline_events]

    def get_merkle_audit_proof_for_evidence(self, evidence_hash: str) -> Optional[list[dict[str, str]]]:
        return self.merkle_dag.get_audit_proof(evidence_hash)
