"""
Biological & DNA Evidence Domain Models for Project CHRONOS.
Manages blood samples, saliva, skin cells, hair/fibers, 16 CODIS STR loci,
and strict legal cold-chain temperature monitoring (<= -20°C).
"""
from datetime import datetime
from enum import Enum
from typing import Any, Optional
from uuid import UUID
from backend.app.domain.base_evidence import BaseEvidence, CustodyStateEnum, EvidenceTypeEnum


class BiologicalSampleTypeEnum(str, Enum):
    BLOOD = "BLOOD"
    SALIVA = "SALIVA"
    SKIN_CELL = "SKIN_CELL"
    HAIR_FIBER = "HAIR_FIBER"
    FINGERPRINT = "FINGERPRINT"
    BONE_TISSUE = "BONE_TISSUE"
    OTHER = "OTHER"


class DonorClassificationEnum(str, Enum):
    VICTIM = "VICTIM"
    SUSPECT = "SUSPECT"
    EXCLUSIONARY = "EXCLUSIONARY"
    UNKNOWN = "UNKNOWN"


# 16 Standard FBI / CODIS Core STR Loci
CODIS_CORE_LOCI = [
    "CSF1PO", "FGA", "TH01", "TPOX", "VWA", "D3S1358", "D5S818", "D7S820",
    "D8S1179", "D13S317", "D16S539", "D18S51", "D21S11", "Penta_D", "Penta_E", "AMEL"
]


class BiologicalEvidence(BaseEvidence):
    """
    Forensic DNA swab and biological trace evidence model.
    """

    def __init__(
        self,
        evidence_tag: str,
        case_id: UUID,
        description: str,
        collected_by: str,
        gps_latitude: float,
        gps_longitude: float,
        sample_type: BiologicalSampleTypeEnum,
        donor_classification: DonorClassificationEnum = DonorClassificationEnum.UNKNOWN,
        sterile_swab_tube_id: Optional[str] = None,
        str_marker_profile: Optional[dict[str, str]] = None,
        codis_match_id: Optional[str] = None,
        cold_chain_temp_celsius: float = -20.0,
        tamper_bag_barcode: Optional[str] = None,
        id: Optional[UUID] = None,
        collected_at: Optional[datetime] = None,
        sha256_hash: Optional[str] = None,
        custody_state: CustodyStateEnum = CustodyStateEnum.SCENE_COLLECTED,
        tamper_seal_broken: bool = False,
        storage_location: Optional[str] = None,
        metadata: Optional[dict[str, Any]] = None,
    ) -> None:
        self.sample_type: BiologicalSampleTypeEnum = sample_type
        self.donor_classification: DonorClassificationEnum = donor_classification
        self.sterile_swab_tube_id: Optional[str] = sterile_swab_tube_id
        self.str_marker_profile: dict[str, str] = str_marker_profile or {}
        self.codis_match_id: Optional[str] = codis_match_id
        self.cold_chain_temp_celsius: float = cold_chain_temp_celsius
        self.tamper_bag_barcode: Optional[str] = tamper_bag_barcode

        super().__init__(
            evidence_tag=evidence_tag,
            case_id=case_id,
            description=description,
            collected_by=collected_by,
            gps_latitude=gps_latitude,
            gps_longitude=gps_longitude,
            evidence_type=EvidenceTypeEnum.BIOLOGICAL,
            id=id,
            collected_at=collected_at,
            sha256_hash=sha256_hash,
            custody_state=custody_state,
            tamper_seal_broken=tamper_seal_broken,
            storage_location=storage_location,
            metadata=metadata,
        )

    def calculate_hash(self) -> str:
        payload = {
            "evidence_tag": self.evidence_tag,
            "case_id": str(self.case_id),
            "sample_type": self.sample_type.value,
            "donor_classification": self.donor_classification.value,
            "sterile_swab_tube_id": self.sterile_swab_tube_id,
            "str_marker_profile": self.str_marker_profile,
            "codis_match_id": self.codis_match_id,
            "collected_at": self.collected_at.isoformat(),
            "gps_latitude": self.gps_latitude,
            "gps_longitude": self.gps_longitude,
        }
        return self.compute_raw_hash(payload)

    def verify_cold_chain(self, max_temp_celsius: float = -20.0) -> bool:
        """
        Verifies that biological DNA storage temperature has remained
        at or below the statutory preservation threshold (default <= -20°C).
        """
        return self.cold_chain_temp_celsius <= max_temp_celsius

    def match_str_profile(self, reference_profile: dict[str, str]) -> tuple[float, int]:
        """
        Compares this sample's STR profile against a reference suspect/victim profile.
        Returns:
            (match_ratio: float, matching_loci_count: int)
        """
        if not self.str_marker_profile or not reference_profile:
            return 0.0, 0

        matches = 0
        total_compared = 0

        for locus, alleles in reference_profile.items():
            if locus in self.str_marker_profile:
                total_compared += 1
                if self.str_marker_profile[locus].strip() == alleles.strip():
                    matches += 1

        if total_compared == 0:
            return 0.0, 0

        ratio = matches / total_compared
        return ratio, matches

    def validate_admissibility(self) -> tuple[bool, str]:
        if self.tamper_seal_broken:
            return False, f"DNA tube tamper seal broken on sample [{self.evidence_tag}]."
        if not self.verify_cold_chain():
            return False, (
                f"Biological evidence degraded: Cold-chain temperature violated "
                f"({self.cold_chain_temp_celsius}°C > -20.0°C)."
            )
        return True, "Biological evidence and DNA cold-chain integrity verified."

    def get_timeline_event(self) -> dict[str, Any]:
        return {
            "event_id": str(self.id),
            "timestamp": self.collected_at.isoformat(),
            "epoch_timestamp": self.collected_at.timestamp(),
            "event_type": "BIOLOGICAL_DNA_COLLECTION",
            "title": f"Collection of {self.sample_type.value} Swab ({self.evidence_tag})",
            "description": f"{self.description} [Donor: {self.donor_classification.value}]",
            "location": {"lat": self.gps_latitude, "lng": self.gps_longitude},
            "source_ref": self.evidence_tag,
            "sha256_hash": self.sha256_hash,
            "codis_match_id": self.codis_match_id,
        }

    def to_graph_nodes_and_edges(self) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
        node = {
            "id": f"dna:{self.id}",
            "label": f"DNA Swab ({self.sample_type.value})",
            "type": "BIOLOGICAL_EVIDENCE",
            "properties": {
                "tag": self.evidence_tag,
                "donor_classification": self.donor_classification.value,
                "codis_match_id": self.codis_match_id,
                "cold_chain_temp": self.cold_chain_temp_celsius,
            },
        }
        nodes = [node]
        edges = []

        if self.codis_match_id:
            person_node = {
                "id": f"person:{self.codis_match_id.lower()}",
                "label": f"CODIS Match: {self.codis_match_id}",
                "type": "PERSON_OF_INTEREST",
                "properties": {"codis_id": self.codis_match_id},
            }
            nodes.append(person_node)
            edges.append({
                "source": f"dna:{self.id}",
                "target": f"person:{self.codis_match_id.lower()}",
                "type": "MATCHES_GENETIC_PROFILE",
                "timestamp": self.collected_at.isoformat(),
                "weight": 0.9999,
            })

        return nodes, edges
