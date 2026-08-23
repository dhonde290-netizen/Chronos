"""
Integration Tests for Master Investigation Orchestrator.
Validates multi-modal evidence ingestion, timeline heap merging,
crime graph construction, encrypted vault commit, and Merkle root audit proofs.
"""
import pytest
import tempfile
from pathlib import Path
from backend.app.domain import Case, WeaponEvidence, BiologicalEvidence, CCTVVideoEvidence
from backend.app.security import EncryptedVault
from backend.app.dsa import MerkleDAG
from backend.app.orchestration import MasterOrchestrator, AsyncEventBus, EventTopic


@pytest.mark.asyncio
async def test_master_orchestrator_full_ingestion_pipeline(
    sample_case: Case,
    sample_weapon_evidence: WeaponEvidence,
    sample_dna_evidence: BiologicalEvidence,
    sample_cctv_evidence: CCTVVideoEvidence,
) -> None:
    with tempfile.TemporaryDirectory() as tmp_dir:
        vault = EncryptedVault(vault_dir=Path(tmp_dir))
        event_bus = AsyncEventBus()
        orchestrator = MasterOrchestrator(event_bus=event_bus, vault=vault)

        # 1. Register Case
        orchestrator.register_case(sample_case)
        assert sample_case.case_number in orchestrator.cases

        # Track bus events
        bus_events = []
        async def event_catcher(evt) -> None:
            bus_events.append(evt)
        event_bus.subscribe(EventTopic.EVIDENCE_INGESTED, event_catcher)

        # 2. Ingest Weapon Evidence (with binary file bytes)
        gun_bytes = b"Raw Ballistic Laser Scan Striation Profile 3D Pointcloud"
        res_gun = await orchestrator.ingest_evidence(sample_weapon_evidence, raw_file_bytes=gun_bytes)
        assert res_gun["evidence_tag"] == "EV-GUN-001"
        assert res_gun["vault_path"] is not None
        assert res_gun["merkle_root"] is not None

        # 3. Ingest DNA Evidence
        res_dna = await orchestrator.ingest_evidence(sample_dna_evidence)
        assert res_dna["evidence_tag"] == "EV-DNA-002"

        # 4. Ingest CCTV Video Evidence
        res_cctv = await orchestrator.ingest_evidence(sample_cctv_evidence)
        assert res_cctv["evidence_tag"] == "EV-CCTV-003"

        # Verify EventBus published 3 ingestion events
        assert len(bus_events) == 3

        # Verify Unified Timeline (ordered by timestamp)
        timeline = orchestrator.get_unified_timeline()
        assert len(timeline) == 3
        for i in range(len(timeline) - 1):
            assert timeline[i]["timestamp_epoch"] <= timeline[i + 1]["timestamp_epoch"]

        # Verify Hetero-Temporal Graph
        graph = orchestrator.crime_graph
        assert graph.get_node_count() >= 5
        assert graph.get_edge_count() >= 3

        # Verify Merkle DAG Audit Proof for Weapon Evidence
        weapon_hash = sample_weapon_evidence.sha256_hash
        proof = orchestrator.get_merkle_audit_proof_for_evidence(weapon_hash)
        assert proof is not None

        is_valid = MerkleDAG.verify_audit_proof(
            leaf_hash=weapon_hash,
            expected_root_hash=res_cctv["merkle_root"],
            proof=proof,
        )
        assert is_valid is True
