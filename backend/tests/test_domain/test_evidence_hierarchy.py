"""
Unit and Property-Based Tests for Polymorphic Evidence Hierarchy.
Validates hashing consistency, admissibility audits, DNA cold-chain compliance,
and CCTV video object search query filters.
"""
import pytest
from datetime import datetime, timezone
from uuid import uuid4
from backend.app.domain import (
    Case,
    CaseStatusEnum,
    CustodyStateEnum,
    EvidenceTypeEnum,
    PhysicalEvidence,
    WeaponEvidence,
    WeaponTypeEnum,
    BiologicalEvidence,
    BiologicalSampleTypeEnum,
    DonorClassificationEnum,
    DigitalEvidence,
    CCTVVideoEvidence,
    DocumentEvidence,
)


def test_physical_weapon_evidence_properties(sample_case: Case, sample_weapon_evidence: WeaponEvidence) -> None:
    assert sample_weapon_evidence.evidence_type == EvidenceTypeEnum.WEAPON
    assert sample_weapon_evidence.serial_number == "BAKY882"
    assert sample_weapon_evidence.registered_owner == "Mark Davis"
    assert len(sample_weapon_evidence.sha256_hash) == 64
    assert sample_weapon_evidence.verify_integrity() is True

    # Validate admissibility
    is_adm, rationale = sample_weapon_evidence.validate_admissibility()
    assert is_adm is True
    assert "integrity and packaging verified" in rationale

    # Test timeline serialization
    event = sample_weapon_evidence.get_timeline_event()
    assert event["event_type"] == "PHYSICAL_EVIDENCE_COLLECTION"
    assert event["source_ref"] == "EV-GUN-001"
    assert event["location"]["lat"] == 37.7749

    # Test graph extraction
    nodes, edges = sample_weapon_evidence.to_graph_nodes_and_edges()
    node_types = [n["type"] for n in nodes]
    assert "PHYSICAL_EVIDENCE" in node_types
    assert "SERIAL_NUMBER" in node_types
    assert "PERSON_OF_INTEREST" in node_types

    edge_types = [e["type"] for e in edges]
    assert "REGISTERED_OWNER_OF" in edge_types
    assert "HAS_SERIAL_NUMBER" in edge_types


def test_tamper_seal_broken_invalidates_evidence(sample_case: Case, sample_weapon_evidence: WeaponEvidence) -> None:
    sample_weapon_evidence.tamper_seal_broken = True
    assert sample_weapon_evidence.verify_integrity() is False
    is_adm, rationale = sample_weapon_evidence.validate_admissibility()
    assert is_adm is False
    assert "Tamper seal broken" in rationale


def test_biological_dna_evidence_cold_chain(sample_case: Case, sample_dna_evidence: BiologicalEvidence) -> None:
    assert sample_dna_evidence.evidence_type == EvidenceTypeEnum.BIOLOGICAL
    assert sample_dna_evidence.verify_cold_chain() is True
    is_adm, rationale = sample_dna_evidence.validate_admissibility()
    assert is_adm is True

    # Violate cold chain temperature (e.g. freezer failure -> -5°C)
    sample_dna_evidence.cold_chain_temp_celsius = -5.0
    assert sample_dna_evidence.verify_cold_chain() is False
    is_adm, rationale = sample_dna_evidence.validate_admissibility()
    assert is_adm is False
    assert "Cold-chain temperature violated" in rationale


def test_dna_str_marker_matching(sample_case: Case, sample_dna_evidence: BiologicalEvidence) -> None:
    # Exact match profile
    exact_suspect_profile = {
        "D3S1358": "15, 18",
        "VWA": "14, 17",
        "FGA": "21, 24",
        "D8S1179": "12, 13",
    }
    match_ratio, loci_count = sample_dna_evidence.match_str_profile(exact_suspect_profile)
    assert match_ratio == 1.0
    assert loci_count == 4

    # Partial / Non-match profile
    mismatched_profile = {
        "D3S1358": "15, 18",
        "VWA": "12, 16",  # mismatch
        "FGA": "19, 20",  # mismatch
    }
    match_ratio, loci_count = sample_dna_evidence.match_str_profile(mismatched_profile)
    assert match_ratio == 1 / 3
    assert loci_count == 1


def test_cctv_video_sighting_search(sample_case: Case, sample_cctv_evidence: CCTVVideoEvidence) -> None:
    assert sample_cctv_evidence.evidence_type == EvidenceTypeEnum.CCTV_VIDEO
    assert sample_cctv_evidence.camera_id == "ALLEYWAY_CAM_02"
    assert len(sample_cctv_evidence.sightings) == 1

    # Search for "red sedan"
    matches = sample_cctv_evidence.search_sightings_by_query("red sedan")
    assert len(matches) == 1
    assert matches[0].plate_text == "7XYZ89"
    assert matches[0].confidence == 0.94

    # Search for "blue truck" (no matches)
    matches_empty = sample_cctv_evidence.search_sightings_by_query("blue truck")
    assert len(matches_empty) == 0

    # Test graph extraction with license plate node
    nodes, edges = sample_cctv_evidence.to_graph_nodes_and_edges()
    node_types = [n["type"] for n in nodes]
    assert "CCTV_CAMERA" in node_types
    assert "VISUAL_DETECTION" in node_types
    assert "LICENSE_PLATE" in node_types


def test_case_attachment_and_court_sealing(
    sample_case: Case,
    sample_weapon_evidence: WeaponEvidence,
    sample_dna_evidence: BiologicalEvidence,
) -> None:
    assert sample_case.get_evidence_count() == 0
    sample_case.attach_evidence(sample_weapon_evidence)
    sample_case.attach_evidence(sample_dna_evidence)
    assert sample_case.get_evidence_count() == 2
    assert sample_case.status == CaseStatusEnum.OPEN

    # Seal case for court
    test_merkle_root = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    test_signature = "ECDSA_SIG_3045022100e4b8a2..."
    sample_case.seal_case_for_court(test_signature, test_merkle_root)

    assert sample_case.status == CaseStatusEnum.SEALED_FOR_COURT
    assert sample_case.merkle_root_hash == test_merkle_root
    assert sample_case.court_attestation_signature == test_signature

    # Attempting to attach evidence to sealed case should raise ValueError
    new_doc = DocumentEvidence(
        evidence_tag="EV-DOC-004",
        case_id=sample_case.id,
        description="Ransom note",
        collected_by="OFFICER_BADGE_402",
        gps_latitude=37.7749,
        gps_longitude=-122.4194,
        document_title="Handwritten Note",
        page_count=1,
    )
    with pytest.raises(ValueError, match="Cannot attach evidence to sealed case"):
        sample_case.attach_evidence(new_doc)
