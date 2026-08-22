"""
Physical & Ballistics Evidence Domain Models for Project CHRONOS.
Encapsulates weapons, shell casings, narcotics, and physical document evidence.
"""
from datetime import datetime
from enum import Enum
from typing import Any, Optional
from uuid import UUID
from backend.app.domain.base_evidence import BaseEvidence, CustodyStateEnum, EvidenceTypeEnum


class WeaponTypeEnum(str, Enum):
    HANDGUN = "HANDGUN"
    REVOLVER = "REVOLVER"
    RIFLE = "RIFLE"
    SHOTGUN = "SHOTGUN"
    KNIFE = "KNIFE"
    BLUNT_FORCE = "BLUNT_FORCE"
    OTHER = "OTHER"


class PhysicalEvidence(BaseEvidence):
    """
    General model for solid physical items collected at a crime scene.
    """

    def __init__(
        self,
        evidence_tag: str,
        case_id: UUID,
        description: str,
        collected_by: str,
        gps_latitude: float,
        gps_longitude: float,
        dimensions_cm: Optional[tuple[float, float, float]] = None,
        weight_grams: Optional[float] = None,
        serial_number: Optional[str] = None,
        tamper_bag_barcode: Optional[str] = None,
        evidence_type: EvidenceTypeEnum = EvidenceTypeEnum.PHYSICAL,
        id: Optional[UUID] = None,
        collected_at: Optional[datetime] = None,
        sha256_hash: Optional[str] = None,
        custody_state: CustodyStateEnum = CustodyStateEnum.SCENE_COLLECTED,
        tamper_seal_broken: bool = False,
        storage_location: Optional[str] = None,
        metadata: Optional[dict[str, Any]] = None,
    ) -> None:
        self.dimensions_cm: Optional[tuple[float, float, float]] = dimensions_cm
        self.weight_grams: Optional[float] = weight_grams
        self.serial_number: Optional[str] = serial_number
        self.tamper_bag_barcode: Optional[str] = tamper_bag_barcode

        super().__init__(
            evidence_tag=evidence_tag,
            case_id=case_id,
            description=description,
            collected_by=collected_by,
            gps_latitude=gps_latitude,
            gps_longitude=gps_longitude,
            evidence_type=evidence_type,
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
            "description": self.description,
            "serial_number": self.serial_number,
            "tamper_bag_barcode": self.tamper_bag_barcode,
            "dimensions_cm": self.dimensions_cm,
            "weight_grams": self.weight_grams,
            "collected_at": self.collected_at.isoformat(),
            "gps_latitude": self.gps_latitude,
            "gps_longitude": self.gps_longitude,
        }
        return self.compute_raw_hash(payload)

    def validate_admissibility(self) -> tuple[bool, str]:
        if self.tamper_seal_broken:
            return False, f"Tamper seal broken on physical evidence bag [{self.evidence_tag}]."
        if not self.tamper_bag_barcode:
            return False, f"Missing verified tamper bag barcode for [{self.evidence_tag}]."
        return True, "Physical evidence integrity and packaging verified."

    def get_timeline_event(self) -> dict[str, Any]:
        return {
            "event_id": str(self.id),
            "timestamp": self.collected_at.isoformat(),
            "epoch_timestamp": self.collected_at.timestamp(),
            "event_type": "PHYSICAL_EVIDENCE_COLLECTION",
            "title": f"Collection of {self.evidence_tag}",
            "description": self.description,
            "location": {"lat": self.gps_latitude, "lng": self.gps_longitude},
            "source_ref": self.evidence_tag,
            "sha256_hash": self.sha256_hash,
        }

    def to_graph_nodes_and_edges(self) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
        node = {
            "id": f"evidence:{self.id}",
            "label": self.evidence_tag,
            "type": "PHYSICAL_EVIDENCE",
            "properties": {
                "description": self.description,
                "serial_number": self.serial_number,
                "storage_location": self.storage_location,
            },
        }
        nodes = [node]
        edges = []

        if self.serial_number:
            serial_node = {
                "id": f"serial:{self.serial_number}",
                "label": f"Serial #{self.serial_number}",
                "type": "SERIAL_NUMBER",
                "properties": {"value": self.serial_number},
            }
            nodes.append(serial_node)
            edges.append({
                "source": f"evidence:{self.id}",
                "target": f"serial:{self.serial_number}",
                "type": "HAS_SERIAL_NUMBER",
                "timestamp": self.collected_at.isoformat(),
            })

        return nodes, edges


class WeaponEvidence(PhysicalEvidence):
    """
    Specialized domain model for firearms and lethal weapons.
    """

    def __init__(
        self,
        evidence_tag: str,
        case_id: UUID,
        description: str,
        collected_by: str,
        gps_latitude: float,
        gps_longitude: float,
        weapon_type: WeaponTypeEnum,
        caliber: Optional[str] = None,
        make_model: Optional[str] = None,
        serial_number: Optional[str] = None,
        firing_pin_signature: Optional[str] = None,
        ballistics_match_score: Optional[float] = None,
        registered_owner: Optional[str] = None,
        tamper_bag_barcode: Optional[str] = None,
        dimensions_cm: Optional[tuple[float, float, float]] = None,
        weight_grams: Optional[float] = None,
        id: Optional[UUID] = None,
        collected_at: Optional[datetime] = None,
        sha256_hash: Optional[str] = None,
        custody_state: CustodyStateEnum = CustodyStateEnum.SCENE_COLLECTED,
        tamper_seal_broken: bool = False,
        storage_location: Optional[str] = None,
        metadata: Optional[dict[str, Any]] = None,
    ) -> None:
        self.weapon_type: WeaponTypeEnum = weapon_type
        self.caliber: Optional[str] = caliber
        self.make_model: Optional[str] = make_model
        self.firing_pin_signature: Optional[str] = firing_pin_signature
        self.ballistics_match_score: Optional[float] = ballistics_match_score
        self.registered_owner: Optional[str] = registered_owner

        super().__init__(
            evidence_tag=evidence_tag,
            case_id=case_id,
            description=description,
            collected_by=collected_by,
            gps_latitude=gps_latitude,
            gps_longitude=gps_longitude,
            dimensions_cm=dimensions_cm,
            weight_grams=weight_grams,
            serial_number=serial_number,
            tamper_bag_barcode=tamper_bag_barcode,
            evidence_type=EvidenceTypeEnum.WEAPON,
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
            "weapon_type": self.weapon_type.value,
            "caliber": self.caliber,
            "make_model": self.make_model,
            "serial_number": self.serial_number,
            "firing_pin_signature": self.firing_pin_signature,
            "registered_owner": self.registered_owner,
            "tamper_bag_barcode": self.tamper_bag_barcode,
            "collected_at": self.collected_at.isoformat(),
            "gps_latitude": self.gps_latitude,
            "gps_longitude": self.gps_longitude,
        }
        return self.compute_raw_hash(payload)

    def to_graph_nodes_and_edges(self) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
        nodes, edges = super().to_graph_nodes_and_edges()

        if self.registered_owner:
            owner_node = {
                "id": f"person:{self.registered_owner.lower().replace(' ', '_')}",
                "label": self.registered_owner,
                "type": "PERSON_OF_INTEREST",
                "properties": {"name": self.registered_owner},
            }
            nodes.append(owner_node)
            edges.append({
                "source": f"person:{self.registered_owner.lower().replace(' ', '_')}",
                "target": f"evidence:{self.id}",
                "type": "REGISTERED_OWNER_OF",
                "timestamp": self.collected_at.isoformat(),
            })

        return nodes, edges


class DocumentEvidence(PhysicalEvidence):
    """
    Physical paper documents, written threats, ledger books, or fake passports.
    """

    def __init__(
        self,
        evidence_tag: str,
        case_id: UUID,
        description: str,
        collected_by: str,
        gps_latitude: float,
        gps_longitude: float,
        document_title: str,
        page_count: int,
        author_alleged: Optional[str] = None,
        contains_handwriting: bool = False,
        redaction_status: bool = False,
        tamper_bag_barcode: Optional[str] = None,
        id: Optional[UUID] = None,
        collected_at: Optional[datetime] = None,
        sha256_hash: Optional[str] = None,
        custody_state: CustodyStateEnum = CustodyStateEnum.SCENE_COLLECTED,
        tamper_seal_broken: bool = False,
        storage_location: Optional[str] = None,
        metadata: Optional[dict[str, Any]] = None,
    ) -> None:
        self.document_title: str = document_title
        self.page_count: int = page_count
        self.author_alleged: Optional[str] = author_alleged
        self.contains_handwriting: bool = contains_handwriting
        self.redaction_status: bool = redaction_status

        super().__init__(
            evidence_tag=evidence_tag,
            case_id=case_id,
            description=description,
            collected_by=collected_by,
            gps_latitude=gps_latitude,
            gps_longitude=gps_longitude,
            tamper_bag_barcode=tamper_bag_barcode,
            evidence_type=EvidenceTypeEnum.DOCUMENT,
            id=id,
            collected_at=collected_at,
            sha256_hash=sha256_hash,
            custody_state=custody_state,
            tamper_seal_broken=tamper_seal_broken,
            storage_location=storage_location,
            metadata=metadata,
        )
