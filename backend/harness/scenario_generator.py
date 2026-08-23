"""
Synthetic Crime Scenario Generator Module for Project CHRONOS.
Generates multi-modal criminal cases with ground-truth temporal timelines,
physical weapons, DNA swabs, CCTV keyframes, and suspect alibis.
"""
from datetime import datetime, timezone
from typing import Any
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
    DocumentEvidence,
)


class SyntheticScenario:
    """
    Container for a generated synthetic crime scenario.
    """

    def __init__(
        self,
        case: Case,
        evidence_items: list[Any],
        ground_truth_suspect_id: str,
        alibi_claim: dict[str, Any],
        scenario_description: str,
    ) -> None:
        self.case: Case = case
        self.evidence_items: list[Any] = evidence_items
        self.ground_truth_suspect_id: str = ground_truth_suspect_id
        self.alibi_claim: dict[str, Any] = alibi_claim
        self.scenario_description: str = scenario_description


class ScenarioGenerator:
    """
    Factory for producing realistic test cases.
    """

    @classmethod
    def generate_armed_robbery_homicide(cls, seed_id: int = 1) -> SyntheticScenario:
        """
        Scenario: Armed Intrusion at Westside Depository.
        Suspect leaves 9mm pistol, DNA swab on shattered display case, and is captured on CCTV.
        """
        case_id = uuid4()
        case = Case(
            case_number=f"CR-SYNTH-{seed_id:04d}",
            title=f"Armed Depository Intrusion & Homicide #{seed_id}",
            incident_type=IncidentTypeEnum.HOMICIDE,
            lead_investigator_id="DETECTIVE_VANCE_402",
            id=case_id,
            description="Intrusion involving 9mm discharge, display glass breach, and suspect escape in red sedan.",
            incident_datetime=datetime(2026, 8, 22, 1, 15, 0, tzinfo=timezone.utc),
            incident_location={"address": "844 Market St", "lat": 37.7749, "lng": -122.4194},
        )

        # 1. Weapon Evidence
        weapon = WeaponEvidence(
            evidence_tag=f"EV-GUN-{seed_id}",
            case_id=case_id,
            description="Glock 19 9mm semi-automatic pistol",
            collected_by="OFFICER_402",
            gps_latitude=37.7749,
            gps_longitude=-122.4194,
            weapon_type=WeaponTypeEnum.HANDGUN,
            caliber="9x19mm Parabellum",
            serial_number=f"GLOCK-SER-{seed_id * 882}",
            registered_owner="Mark Davis",
            tamper_bag_barcode=f"TBAG-W-{seed_id}",
            firing_pin_signature="FP-GLOCK-REC-01",
            ballistics_match_score=0.99,
        )

        # 2. DNA Swab Evidence
        dna = BiologicalEvidence(
            evidence_tag=f"EV-DNA-{seed_id}",
            case_id=case_id,
            description="Blood droplet swab on shattered glass frame",
            collected_by="OFFICER_402",
            gps_latitude=37.77491,
            gps_longitude=-122.41941,
            sample_type=BiologicalSampleTypeEnum.BLOOD,
            donor_classification=DonorClassificationEnum.SUSPECT,
            sterile_swab_tube_id=f"TUBE-DNA-{seed_id}",
            cold_chain_temp_celsius=-23.0,
            tamper_bag_barcode=f"TBAG-D-{seed_id}",
            codis_match_id="SUSPECT_MARK_DAVIS",
            str_marker_profile={
                "D3S1358": "15, 18",
                "VWA": "14, 17",
                "FGA": "21, 24",
                "D8S1179": "12, 13",
            },
        )

        # 3. CCTV Video Evidence
        cctv = CCTVVideoEvidence(
            evidence_tag=f"EV-CCTV-{seed_id}",
            case_id=case_id,
            description="Service alley surveillance camera stream",
            collected_by="OFFICER_402",
            gps_latitude=37.77495,
            gps_longitude=-122.41950,
            camera_id=f"CAM_ALLEY_{seed_id}",
            duration_seconds=1800.0,
        )
        cctv.add_sighting(
            timestamp_sec=74.0,
            label="car",
            confidence=0.96,
            bounding_box=(0.1, 0.3, 0.7, 0.8),
            color_label="red",
            plate_text="7XYZ89",
        )

        # 4. Suspect False Alibi Claim (Supersonic impossibility)
        alibi = {
            "suspect_id": "SUSPECT_MARK_DAVIS",
            "claimed_location": {"lat": 37.8044, "lng": -122.2711, "name": "East Bay Club"},
            "claimed_timestamp_epoch": 1020.0,  # Only 20 seconds after gunshot at 1000.0s (13.5 km away)
            "is_truthful": False,
        }

        evidence_items = [weapon, dna, cctv]
        for e in evidence_items:
            case.attach_evidence(e)

        return SyntheticScenario(
            case=case,
            evidence_items=evidence_items,
            ground_truth_suspect_id="SUSPECT_MARK_DAVIS",
            alibi_claim=alibi,
            scenario_description="Armed robbery with physical weapon, DNA blood match, CCTV vehicle sighting, and falsified supersonic alibi.",
        )
