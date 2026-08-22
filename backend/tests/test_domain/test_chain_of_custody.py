"""
Unit Tests for Chain of Custody State Pattern & Legal Lifecycle Transitions.
Validates legal transition rules, illegal skip rejection, and unbroken transfer audit logs.
"""
import pytest
from backend.app.domain import (
    ChainOfCustodyManager,
    CustodyStateEnum,
    SceneCollectedState,
    StoredInVaultState,
    UnderLabAnalysisState,
    TransferredToCourtState,
    ReleasedOrArchivedState,
    WeaponEvidence,
)


def test_chain_of_custody_valid_full_lifecycle(sample_weapon_evidence: WeaponEvidence) -> None:
    custody = ChainOfCustodyManager(sample_weapon_evidence)
    assert custody.current_state.get_state_enum() == CustodyStateEnum.SCENE_COLLECTED
    assert sample_weapon_evidence.custody_state == CustodyStateEnum.SCENE_COLLECTED

    # Step 1: On-scene -> Vault Intake
    custody.move_to_vault(
        officer_id="VAULT_CUSTODIAN_SGT_MILLER",
        locker_id="LOCKER_409",
        signature="SIG_VAULT_001",
    )
    assert custody.current_state.get_state_enum() == CustodyStateEnum.STORED_IN_VAULT
    assert sample_weapon_evidence.custody_state == CustodyStateEnum.STORED_IN_VAULT
    assert sample_weapon_evidence.storage_location == "LOCKER_409"

    # Step 2: Vault -> Lab Analysis
    custody.move_to_lab(
        examiner_id="LAB_EXAMINER_DR_ARIS",
        lab_name="State Ballistics Lab",
        signature="SIG_LAB_002",
    )
    assert custody.current_state.get_state_enum() == CustodyStateEnum.UNDER_LAB_ANALYSIS
    assert sample_weapon_evidence.custody_state == CustodyStateEnum.UNDER_LAB_ANALYSIS

    # Step 3: Lab Analysis -> Back to Vault
    custody.move_to_vault(
        officer_id="VAULT_CUSTODIAN_SGT_MILLER",
        locker_id="LOCKER_409",
        signature="SIG_VAULT_003",
    )
    assert custody.current_state.get_state_enum() == CustodyStateEnum.STORED_IN_VAULT

    # Step 4: Vault -> Courtroom Presentation
    custody.move_to_court(
        prosecutor_id="PROSECUTOR_SARAH_CHEN",
        court_name="Superior Courtroom 4B",
        signature="SIG_COURT_004",
    )
    assert custody.current_state.get_state_enum() == CustodyStateEnum.TRANSFERRED_TO_COURT

    # Step 5: Courtroom -> Returned to Vault
    custody.move_to_vault(
        officer_id="VAULT_CUSTODIAN_SGT_MILLER",
        locker_id="LOCKER_409",
        signature="SIG_VAULT_005",
    )
    assert custody.current_state.get_state_enum() == CustodyStateEnum.STORED_IN_VAULT

    # Step 6: Vault -> Final Archive
    custody.archive_evidence(
        officer_id="ARCHIVE_OFFICER_JONES",
        reason="Case adjudicated. Transferred to long-term cold storage.",
        signature="SIG_ARCHIVE_006",
    )
    assert custody.current_state.get_state_enum() == CustodyStateEnum.RELEASED_OR_ARCHIVED

    # Verify unbroken transfer history
    history = custody.get_transfer_history()
    assert len(history) == 6
    assert history[0]["from_state"] == "SCENE_COLLECTED"
    assert history[0]["to_state"] == "STORED_IN_VAULT"
    assert history[1]["from_state"] == "STORED_IN_VAULT"
    assert history[1]["to_state"] == "UNDER_LAB_ANALYSIS"
    assert history[-1]["to_state"] == "RELEASED_OR_ARCHIVED"


def test_illegal_transition_scene_to_lab_rejected(sample_weapon_evidence: WeaponEvidence) -> None:
    custody = ChainOfCustodyManager(sample_weapon_evidence)
    # Attempting to send freshly collected evidence to lab without vault intake
    with pytest.raises(ValueError, match="Legal violation: Evidence collected on scene must first be logged into Vault"):
        custody.move_to_lab(
            examiner_id="LAB_EXAMINER_DR_ARIS",
            lab_name="Ballistics Lab",
            signature="SIG_INVALID",
        )


def test_illegal_transition_scene_to_court_rejected(sample_weapon_evidence: WeaponEvidence) -> None:
    custody = ChainOfCustodyManager(sample_weapon_evidence)
    # Attempting to bring evidence straight from crime scene into court
    with pytest.raises(ValueError, match="Legal violation: Evidence cannot be transferred directly from crime scene to court"):
        custody.move_to_court(
            prosecutor_id="PROSECUTOR_SARAH",
            court_name="Court 1A",
            signature="SIG_INVALID",
        )


def test_illegal_transition_lab_to_court_rejected(sample_weapon_evidence: WeaponEvidence) -> None:
    custody = ChainOfCustodyManager(sample_weapon_evidence)
    custody.move_to_vault("VAULT_OFFICER", "LOCKER_1", "SIG_1")
    custody.move_to_lab("LAB_EXAMINER", "DNA Lab", "SIG_2")

    # While in lab, attempting to move directly to court without vault return
    with pytest.raises(ValueError, match="Legal violation: Evidence under lab testing must return to vault"):
        custody.move_to_court("PROSECUTOR", "Court 1A", "SIG_INVALID")
