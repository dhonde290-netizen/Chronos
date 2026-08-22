"""
Pytest configuration and shared fixtures for Project CHRONOS test suites.
"""
import pytest
from datetime import datetime, timezone
from uuid import uuid4
from backend.app.domain import (
    Case,
    IncidentTypeEnum,
    WeaponEvidence,
    WeaponTypeEnum,
    BiologicalEvidence,
    BiologicalSampleTypeEnum,
    DonorClassificationEnum,
    CCTVVideoEvidence,
)


@pytest.fixture
def sample_case() -> Case:
    return Case(
        case_number="CR-2026-9042",
        title="Armed Robbery & Homicide at Westside Depository",
        description="Armed intrusion involving 9mm firearm discharge and vault tampering.",
        incident_type=IncidentTypeEnum.HOMICIDE,
        lead_investigator_id="OFFICER_BADGE_402",
        incident_datetime=datetime(2026, 8, 22, 1, 15, 0, tzinfo=timezone.utc),
        incident_location={"address": "844 Market St, Downtown", "lat": 37.7749, "lng": -122.4194},
    )


@pytest.fixture
def sample_weapon_evidence(sample_case: Case) -> WeaponEvidence:
    return WeaponEvidence(
        evidence_tag="EV-GUN-001",
        case_id=sample_case.id,
        description="Glock 19 Gen 5 9mm semi-automatic pistol with threaded barrel",
        collected_by="OFFICER_BADGE_402",
        gps_latitude=37.7749,
        gps_longitude=-122.4194,
        weapon_type=WeaponTypeEnum.HANDGUN,
        caliber="9x19mm Parabellum",
        make_model="Glock 19 Gen 5",
        serial_number="BAKY882",
        registered_owner="Mark Davis",
        tamper_bag_barcode="TBAG-9988221",
        firing_pin_signature="FP-GLOCK-REC-01",
        ballistics_match_score=0.985,
    )


@pytest.fixture
def sample_dna_evidence(sample_case: Case) -> BiologicalEvidence:
    return BiologicalEvidence(
        evidence_tag="EV-DNA-002",
        case_id=sample_case.id,
        description="Blood swab collected from shattered glass on display case",
        collected_by="OFFICER_BADGE_402",
        gps_latitude=37.77492,
        gps_longitude=-122.41941,
        sample_type=BiologicalSampleTypeEnum.BLOOD,
        donor_classification=DonorClassificationEnum.SUSPECT,
        sterile_swab_tube_id="TUBE-DNA-7718",
        cold_chain_temp_celsius=-22.5,
        tamper_bag_barcode="TBAG-DNA-1102",
        codis_match_id="SUSPECT_MARK_DAVIS",
        str_marker_profile={
            "D3S1358": "15, 18",
            "VWA": "14, 17",
            "FGA": "21, 24",
            "D8S1179": "12, 13",
            "D21S11": "28, 30",
            "D18S51": "16, 19",
            "AMEL": "X, Y",
        },
    )


@pytest.fixture
def sample_cctv_evidence(sample_case: Case) -> CCTVVideoEvidence:
    cctv = CCTVVideoEvidence(
        evidence_tag="EV-CCTV-003",
        case_id=sample_case.id,
        description="High-definition surveillance footage from rear service alleyway",
        collected_by="OFFICER_BADGE_402",
        gps_latitude=37.77495,
        gps_longitude=-122.41950,
        camera_id="ALLEYWAY_CAM_02",
        duration_seconds=3600.0,
        fps=30.0,
        resolution="3840x2160",
    )
    cctv.add_sighting(
        timestamp_sec=74.5,
        label="sedan",
        confidence=0.94,
        bounding_box=(0.15, 0.45, 0.65, 0.85),
        color_label="red",
        plate_text="7XYZ89",
    )
    return cctv
