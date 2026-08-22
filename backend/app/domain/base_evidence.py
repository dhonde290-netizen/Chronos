"""
Abstract Base Evidence Module for Project CHRONOS.
Implements the Template Method Pattern and defines universal forensic attributes.
Complies with ISO/IEC 27037:2012 (Handling of Digital and Physical Evidence).
"""
from abc import ABC, abstractmethod
from datetime import datetime, timezone
from enum import Enum
from typing import Any, Optional
from uuid import UUID, uuid4
import hashlib
import json


class EvidenceTypeEnum(str, Enum):
    PHYSICAL = "PHYSICAL"
    WEAPON = "WEAPON"
    DOCUMENT = "DOCUMENT"
    BIOLOGICAL = "BIOLOGICAL"
    DIGITAL = "DIGITAL"
    CCTV_VIDEO = "CCTV_VIDEO"
    AUDIO_STATEMENT = "AUDIO_STATEMENT"
    TELEMETRY_LOG = "TELEMETRY_LOG"


class CustodyStateEnum(str, Enum):
    SCENE_COLLECTED = "SCENE_COLLECTED"
    STORED_IN_VAULT = "STORED_IN_VAULT"
    UNDER_LAB_ANALYSIS = "UNDER_LAB_ANALYSIS"
    TRANSFERRED_TO_COURT = "TRANSFERRED_TO_COURT"
    RELEASED_OR_ARCHIVED = "RELEASED_OR_ARCHIVED"


class BaseEvidence(ABC):
    """
    Abstract Base Class for all forensic evidence entities.
    Enforces immutability, cryptographic hashing, spatial-temporal stamping,
    and polymorphic conversion to timeline events and graph structures.
    """

    def __init__(
        self,
        evidence_tag: str,
        case_id: UUID,
        description: str,
        collected_by: str,
        gps_latitude: float,
        gps_longitude: float,
        evidence_type: EvidenceTypeEnum,
        id: Optional[UUID] = None,
        collected_at: Optional[datetime] = None,
        sha256_hash: Optional[str] = None,
        custody_state: CustodyStateEnum = CustodyStateEnum.SCENE_COLLECTED,
        tamper_seal_broken: bool = False,
        storage_location: Optional[str] = None,
        metadata: Optional[dict[str, Any]] = None,
    ) -> None:
        self.id: UUID = id or uuid4()
        self.case_id: UUID = case_id
        self.evidence_tag: str = evidence_tag
        self.description: str = description
        self.evidence_type: EvidenceTypeEnum = evidence_type
        self.collected_by: str = collected_by
        self.collected_at: datetime = collected_at or datetime.now(timezone.utc)
        self.gps_latitude: float = gps_latitude
        self.gps_longitude: float = gps_longitude
        self.custody_state: CustodyStateEnum = custody_state
        self.tamper_seal_broken: bool = tamper_seal_broken
        self.storage_location: Optional[str] = storage_location
        self.metadata: dict[str, Any] = metadata or {}
        
        # Calculate or assign hash
        self.sha256_hash: str = sha256_hash or self.calculate_hash()

    @abstractmethod
    def calculate_hash(self) -> str:
        """
        Calculates an authentic SHA-256 bitstream cryptographic fingerprint
        over all intrinsic and invariant attributes of this evidence piece.
        """
        pass

    @abstractmethod
    def validate_admissibility(self) -> tuple[bool, str]:
        """
        Audits statutory and evidentiary admissibility rules.
        Returns:
            (is_admissible: bool, rationale: str)
        """
        pass

    @abstractmethod
    def get_timeline_event(self) -> dict[str, Any]:
        """
        Serializes this evidence item into a uniform temporal payload
        suitable for K-Way Min-Heap priority queue sorting.
        """
        pass

    @abstractmethod
    def to_graph_nodes_and_edges(self) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
        """
        Extracts entities and relational triples from this evidence piece
        to populate the Heterogeneous Temporal Crime Graph (HT-FG).
        Returns:
            (nodes: list[dict], edges: list[dict])
        """
        pass

    def compute_raw_hash(self, payload: dict[str, Any]) -> str:
        """
        Standardized deterministic hashing helper for child classes.
        """
        serialized = json.dumps(payload, sort_keys=True, default=str).encode("utf-8")
        return hashlib.sha256(serialized).hexdigest()

    def verify_integrity(self) -> bool:
        """
        Verifies if the current instance's calculated hash matches its registered hash.
        """
        if self.tamper_seal_broken:
            return False
        return self.calculate_hash() == self.sha256_hash

    def to_dict(self) -> dict[str, Any]:
        """
        Universal dictionary serializer.
        """
        return {
            "id": str(self.id),
            "case_id": str(self.case_id),
            "evidence_tag": self.evidence_tag,
            "description": self.description,
            "evidence_type": self.evidence_type.value,
            "collected_by": self.collected_by,
            "collected_at": self.collected_at.isoformat(),
            "gps_latitude": self.gps_latitude,
            "gps_longitude": self.gps_longitude,
            "custody_state": self.custody_state.value,
            "tamper_seal_broken": self.tamper_seal_broken,
            "storage_location": self.storage_location,
            "sha256_hash": self.sha256_hash,
            "metadata": self.metadata,
        }

    def __repr__(self) -> str:
        return f"<{self.__class__.__name__}(tag={self.evidence_tag}, type={self.evidence_type.value}, state={self.custody_state.value})>"
