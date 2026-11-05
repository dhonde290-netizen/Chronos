"""
Case Entity & Sworn Role Management Module for Project CHRONOS.
Encapsulates case state, incident classification, assigned team members,
evidence cataloging, and cryptographic courtroom sealing.
"""
from datetime import datetime, timezone
from enum import Enum
from typing import Any, Optional
from uuid import UUID, uuid4
from backend.app.domain.base_evidence import BaseEvidence


class IncidentTypeEnum(str, Enum):
    HOMICIDE = "HOMICIDE"
    ARMED_ROBBERY = "ARMED_ROBBERY"
    CYBER_EXTORTION = "CYBER_EXTORTION"
    BURGLARY = "BURGLARY"
    NARCOTICS_TRAFFICKING = "NARCOTICS_TRAFFICKING"
    ASSAULT = "ASSAULT"
    INSIDER_EXFILTRATION = "INSIDER_EXFILTRATION"
    ESPIONAGE = "ESPIONAGE"
    OTHER = "OTHER"


class CaseStatusEnum(str, Enum):
    OPEN = "OPEN"
    UNDER_INVESTIGATION = "UNDER_INVESTIGATION"
    ACTIVE_INVESTIGATION = "ACTIVE_INVESTIGATION"
    PENDING_REVIEW = "PENDING_REVIEW"
    SEALED_FOR_COURT = "SEALED_FOR_COURT"
    CLOSED = "CLOSED"


class SwornRoleEnum(str, Enum):
    FIRST_RESPONDER = "FIRST_RESPONDER"
    LEAD_DETECTIVE = "LEAD_DETECTIVE"
    LAB_EXAMINER = "LAB_EXAMINER"
    PROSECUTOR = "PROSECUTOR"
    VAULT_CUSTODIAN = "VAULT_CUSTODIAN"


class Case:
    """
    Core Domain Entity representing an active or archived criminal investigation.
    """

    def __init__(
        self,
        case_number: str,
        title: str,
        incident_type: IncidentTypeEnum,
        lead_investigator_id: str,
        id: Optional[UUID] = None,
        description: str = "",
        incident_datetime: Optional[datetime] = None,
        incident_location: Optional[dict[str, Any]] = None,
        assigned_team: Optional[list[str]] = None,
        status: CaseStatusEnum = CaseStatusEnum.OPEN,
        created_at: Optional[datetime] = None,
        merkle_root_hash: Optional[str] = None,
        court_attestation_signature: Optional[str] = None,
        metadata: Optional[dict[str, Any]] = None,
    ) -> None:
        self.id: UUID = id or uuid4()
        self.case_number: str = case_number
        self.title: str = title
        self.description: str = description
        self.incident_type: IncidentTypeEnum = incident_type
        self.lead_investigator_id: str = lead_investigator_id
        self.incident_datetime: datetime = incident_datetime or datetime.now(timezone.utc)
        self.incident_location: dict[str, Any] = incident_location or {"address": "Unknown", "lat": 0.0, "lng": 0.0}
        self.assigned_team: list[str] = assigned_team or [lead_investigator_id]
        self.status: CaseStatusEnum = status
        self.created_at: datetime = created_at or datetime.now(timezone.utc)
        self.merkle_root_hash: Optional[str] = merkle_root_hash
        self.court_attestation_signature: Optional[str] = court_attestation_signature
        self.metadata: dict[str, Any] = metadata or {}

        # In-memory evidence catalog
        self.evidence_catalog: dict[UUID, BaseEvidence] = {}

    def attach_evidence(self, evidence: BaseEvidence) -> None:
        """
        Attaches a piece of forensic evidence to this case.
        """
        if self.status == CaseStatusEnum.SEALED_FOR_COURT:
            raise ValueError(f"Cannot attach evidence to sealed case [{self.case_number}].")
        self.evidence_catalog[evidence.id] = evidence

    def get_evidence_count(self) -> int:
        return len(self.evidence_catalog)

    def get_evidence_by_id(self, evidence_id: UUID) -> Optional[BaseEvidence]:
        return self.evidence_catalog.get(evidence_id)

    def seal_case_for_court(self, attestation_signature: str, merkle_root: str) -> None:
        """
        Locks the case into an immutable state with sworn digital signatures.
        """
        if not self.evidence_catalog:
            raise ValueError("Cannot seal a case with zero evidence items.")
        if not attestation_signature or not merkle_root:
            raise ValueError("Attestation signature and Merkle root hash are required to seal a case.")

        self.merkle_root_hash = merkle_root
        self.court_attestation_signature = attestation_signature
        self.status = CaseStatusEnum.SEALED_FOR_COURT

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": str(self.id),
            "case_number": self.case_number,
            "title": self.title,
            "description": self.description,
            "incident_type": self.incident_type.value,
            "lead_investigator_id": self.lead_investigator_id,
            "incident_datetime": self.incident_datetime.isoformat(),
            "incident_location": self.incident_location,
            "assigned_team": self.assigned_team,
            "status": self.status.value,
            "created_at": self.created_at.isoformat(),
            "merkle_root_hash": self.merkle_root_hash,
            "court_attestation_signature": self.court_attestation_signature,
            "evidence_count": len(self.evidence_catalog),
            "metadata": self.metadata,
        }

    def __repr__(self) -> str:
        return f"<Case({self.case_number}, status={self.status.value}, items={len(self.evidence_catalog)})>"
