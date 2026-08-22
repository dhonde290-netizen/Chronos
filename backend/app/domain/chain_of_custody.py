"""
Chain of Custody State Pattern & Transfer Management Module.
Enforces statutory legal lifecycle rules (FRE 902 / Section 65B compliance)
and tracks immutable handoff records between sworn custodians.
"""
from abc import ABC, abstractmethod
from datetime import datetime, timezone
from typing import Any, Optional
from uuid import UUID, uuid4
from backend.app.domain.base_evidence import BaseEvidence, CustodyStateEnum


class CustodyTransferRecord:
    """
    Immutable Value Object representing a single signed custody transition.
    """

    def __init__(
        self,
        evidence_id: UUID,
        from_officer_id: str,
        to_officer_id: str,
        from_state: CustodyStateEnum,
        to_state: CustodyStateEnum,
        reason: str,
        signature_proof: str,
        id: Optional[UUID] = None,
        timestamp: Optional[datetime] = None,
        location: Optional[str] = None,
    ) -> None:
        self.id: UUID = id or uuid4()
        self.evidence_id: UUID = evidence_id
        self.from_officer_id: str = from_officer_id
        self.to_officer_id: str = to_officer_id
        self.from_state: CustodyStateEnum = from_state
        self.to_state: CustodyStateEnum = to_state
        self.reason: str = reason
        self.signature_proof: str = signature_proof
        self.timestamp: datetime = timestamp or datetime.now(timezone.utc)
        self.location: Optional[str] = location

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": str(self.id),
            "evidence_id": str(self.evidence_id),
            "from_officer_id": self.from_officer_id,
            "to_officer_id": self.to_officer_id,
            "from_state": self.from_state.value,
            "to_state": self.to_state.value,
            "reason": self.reason,
            "signature_proof": self.signature_proof,
            "timestamp": self.timestamp.isoformat(),
            "location": self.location,
        }


# ============================================================================
# STATE PATTERN IMPLEMENTATION FOR CHAIN OF CUSTODY
# ============================================================================

class CustodyState(ABC):
    """
    Abstract State in the State Pattern.
    """

    @abstractmethod
    def get_state_enum(self) -> CustodyStateEnum:
        pass

    @abstractmethod
    def transfer_to_vault(self, context: "ChainOfCustodyManager", officer_id: str, locker_id: str, signature: str) -> None:
        pass

    @abstractmethod
    def transfer_to_lab(self, context: "ChainOfCustodyManager", examiner_id: str, lab_name: str, signature: str) -> None:
        pass

    @abstractmethod
    def transfer_to_court(self, context: "ChainOfCustodyManager", prosecutor_id: str, court_name: str, signature: str) -> None:
        pass

    @abstractmethod
    def release_or_archive(self, context: "ChainOfCustodyManager", officer_id: str, reason: str, signature: str) -> None:
        pass


class SceneCollectedState(CustodyState):
    """
    Initial state when evidence is bagged on scene.
    Allowed Next State: STORED_IN_VAULT.
    """

    def get_state_enum(self) -> CustodyStateEnum:
        return CustodyStateEnum.SCENE_COLLECTED

    def transfer_to_vault(self, context: "ChainOfCustodyManager", officer_id: str, locker_id: str, signature: str) -> None:
        context._execute_state_transition(
            to_state_obj=StoredInVaultState(),
            to_state_enum=CustodyStateEnum.STORED_IN_VAULT,
            to_officer_id=officer_id,
            reason=f"Evidence intake into secure locker [{locker_id}].",
            signature=signature,
            location=locker_id,
        )

    def transfer_to_lab(self, context: "ChainOfCustodyManager", examiner_id: str, lab_name: str, signature: str) -> None:
        raise ValueError("Legal violation: Evidence collected on scene must first be logged into Vault before Lab transfer.")

    def transfer_to_court(self, context: "ChainOfCustodyManager", prosecutor_id: str, court_name: str, signature: str) -> None:
        raise ValueError("Legal violation: Evidence cannot be transferred directly from crime scene to court.")

    def release_or_archive(self, context: "ChainOfCustodyManager", officer_id: str, reason: str, signature: str) -> None:
        raise ValueError("Legal violation: Freshly collected evidence cannot be released without vault intake.")


class StoredInVaultState(CustodyState):
    """
    Evidence is safely locked in the precinct vault.
    Allowed Next States: UNDER_LAB_ANALYSIS, TRANSFERRED_TO_COURT, RELEASED_OR_ARCHIVED.
    """

    def get_state_enum(self) -> CustodyStateEnum:
        return CustodyStateEnum.STORED_IN_VAULT

    def transfer_to_vault(self, context: "ChainOfCustodyManager", officer_id: str, locker_id: str, signature: str) -> None:
        raise ValueError("Evidence is already stored in the evidence vault.")

    def transfer_to_lab(self, context: "ChainOfCustodyManager", examiner_id: str, lab_name: str, signature: str) -> None:
        context._execute_state_transition(
            to_state_obj=UnderLabAnalysisState(),
            to_state_enum=CustodyStateEnum.UNDER_LAB_ANALYSIS,
            to_officer_id=examiner_id,
            reason=f"Checked out for forensic analysis at [{lab_name}].",
            signature=signature,
            location=lab_name,
        )

    def transfer_to_court(self, context: "ChainOfCustodyManager", prosecutor_id: str, court_name: str, signature: str) -> None:
        context._execute_state_transition(
            to_state_obj=TransferredToCourtState(),
            to_state_enum=CustodyStateEnum.TRANSFERRED_TO_COURT,
            to_officer_id=prosecutor_id,
            reason=f"Checked out as Trial Exhibit for [{court_name}].",
            signature=signature,
            location=court_name,
        )

    def release_or_archive(self, context: "ChainOfCustodyManager", officer_id: str, reason: str, signature: str) -> None:
        context._execute_state_transition(
            to_state_obj=ReleasedOrArchivedState(),
            to_state_enum=CustodyStateEnum.RELEASED_OR_ARCHIVED,
            to_officer_id=officer_id,
            reason=f"Archived or released: {reason}",
            signature=signature,
            location="Archive Repository",
        )


class UnderLabAnalysisState(CustodyState):
    """
    Evidence is actively being examined in a forensic laboratory.
    Allowed Next State: STORED_IN_VAULT.
    """

    def get_state_enum(self) -> CustodyStateEnum:
        return CustodyStateEnum.UNDER_LAB_ANALYSIS

    def transfer_to_vault(self, context: "ChainOfCustodyManager", officer_id: str, locker_id: str, signature: str) -> None:
        context._execute_state_transition(
            to_state_obj=StoredInVaultState(),
            to_state_enum=CustodyStateEnum.STORED_IN_VAULT,
            to_officer_id=officer_id,
            reason=f"Lab testing complete. Returned to secure locker [{locker_id}].",
            signature=signature,
            location=locker_id,
        )

    def transfer_to_lab(self, context: "ChainOfCustodyManager", examiner_id: str, lab_name: str, signature: str) -> None:
        raise ValueError("Evidence is already under active laboratory analysis.")

    def transfer_to_court(self, context: "ChainOfCustodyManager", prosecutor_id: str, court_name: str, signature: str) -> None:
        raise ValueError("Legal violation: Evidence under lab testing must return to vault before court presentation.")

    def release_or_archive(self, context: "ChainOfCustodyManager", officer_id: str, reason: str, signature: str) -> None:
        raise ValueError("Legal violation: Cannot release evidence while lab testing is ongoing.")


class TransferredToCourtState(CustodyState):
    """
    Evidence is present as an exhibit in a judicial courtroom proceeding.
    Allowed Next State: STORED_IN_VAULT.
    """

    def get_state_enum(self) -> CustodyStateEnum:
        return CustodyStateEnum.TRANSFERRED_TO_COURT

    def transfer_to_vault(self, context: "ChainOfCustodyManager", officer_id: str, locker_id: str, signature: str) -> None:
        context._execute_state_transition(
            to_state_obj=StoredInVaultState(),
            to_state_enum=CustodyStateEnum.STORED_IN_VAULT,
            to_officer_id=officer_id,
            reason=f"Court hearing concluded. Returned to vault locker [{locker_id}].",
            signature=signature,
            location=locker_id,
        )

    def transfer_to_lab(self, context: "ChainOfCustodyManager", examiner_id: str, lab_name: str, signature: str) -> None:
        raise ValueError("Legal violation: Evidence in court must be returned to vault before re-testing.")

    def transfer_to_court(self, context: "ChainOfCustodyManager", prosecutor_id: str, court_name: str, signature: str) -> None:
        raise ValueError("Evidence is already present in court.")

    def release_or_archive(self, context: "ChainOfCustodyManager", officer_id: str, reason: str, signature: str) -> None:
        raise ValueError("Legal violation: Cannot archive evidence while active in court proceedings.")


class ReleasedOrArchivedState(CustodyState):
    """
    Terminal state: evidence has been released to owner or archived indefinitely.
    """

    def get_state_enum(self) -> CustodyStateEnum:
        return CustodyStateEnum.RELEASED_OR_ARCHIVED

    def transfer_to_vault(self, context: "ChainOfCustodyManager", officer_id: str, locker_id: str, signature: str) -> None:
        raise ValueError("Archived or released evidence cannot be transferred back to active vault.")

    def transfer_to_lab(self, context: "ChainOfCustodyManager", examiner_id: str, lab_name: str, signature: str) -> None:
        raise ValueError("Cannot transfer archived evidence to lab.")

    def transfer_to_court(self, context: "ChainOfCustodyManager", prosecutor_id: str, court_name: str, signature: str) -> None:
        raise ValueError("Cannot transfer archived evidence to court.")

    def release_or_archive(self, context: "ChainOfCustodyManager", officer_id: str, reason: str, signature: str) -> None:
        raise ValueError("Evidence is already archived or released.")


# ============================================================================
# CHAIN OF CUSTODY CONTEXT MANAGER
# ============================================================================

class ChainOfCustodyManager:
    """
    Context class in the State Pattern that manages state transitions
    and maintains the unbroken chronological transfer ledger.
    """

    def __init__(self, evidence: BaseEvidence, initial_state: Optional[CustodyState] = None) -> None:
        self.evidence: BaseEvidence = evidence
        self.current_state: CustodyState = initial_state or self._resolve_state_obj(evidence.custody_state)
        self.transfer_history: list[CustodyTransferRecord] = []

    def _resolve_state_obj(self, state_enum: CustodyStateEnum) -> CustodyState:
        if state_enum == CustodyStateEnum.SCENE_COLLECTED:
            return SceneCollectedState()
        elif state_enum == CustodyStateEnum.STORED_IN_VAULT:
            return StoredInVaultState()
        elif state_enum == CustodyStateEnum.UNDER_LAB_ANALYSIS:
            return UnderLabAnalysisState()
        elif state_enum == CustodyStateEnum.TRANSFERRED_TO_COURT:
            return TransferredToCourtState()
        elif state_enum == CustodyStateEnum.RELEASED_OR_ARCHIVED:
            return ReleasedOrArchivedState()
        return SceneCollectedState()

    def _execute_state_transition(
        self,
        to_state_obj: CustodyState,
        to_state_enum: CustodyStateEnum,
        to_officer_id: str,
        reason: str,
        signature: str,
        location: Optional[str] = None,
    ) -> None:
        from_state_enum = self.current_state.get_state_enum()
        from_officer_id = self.evidence.collected_by

        if self.transfer_history:
            from_officer_id = self.transfer_history[-1].to_officer_id

        record = CustodyTransferRecord(
            evidence_id=self.evidence.id,
            from_officer_id=from_officer_id,
            to_officer_id=to_officer_id,
            from_state=from_state_enum,
            to_state=to_state_enum,
            reason=reason,
            signature_proof=signature,
            location=location,
        )

        self.transfer_history.append(record)
        self.current_state = to_state_obj
        self.evidence.custody_state = to_state_enum
        if location:
            self.evidence.storage_location = location

    def move_to_vault(self, officer_id: str, locker_id: str, signature: str) -> None:
        self.current_state.transfer_to_vault(self, officer_id, locker_id, signature)

    def move_to_lab(self, examiner_id: str, lab_name: str, signature: str) -> None:
        self.current_state.transfer_to_lab(self, examiner_id, lab_name, signature)

    def move_to_court(self, prosecutor_id: str, court_name: str, signature: str) -> None:
        self.current_state.transfer_to_court(self, prosecutor_id, court_name, signature)

    def archive_evidence(self, officer_id: str, reason: str, signature: str) -> None:
        self.current_state.release_or_archive(self, officer_id, reason, signature)

    def get_transfer_history(self) -> list[dict[str, Any]]:
        return [record.to_dict() for record in self.transfer_history]
