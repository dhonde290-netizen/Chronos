"""
Unit Tests for JWT Token Creation & RBAC Role Enforcement.
"""
import pytest
from backend.app.domain.case import SwornRoleEnum
from backend.app.security import AuthManager, AuthException


def test_jwt_token_lifecycle() -> None:
    token = AuthManager.create_access_token(
        subject="officer_402",
        role=SwornRoleEnum.LEAD_DETECTIVE,
        badge_number="BADGE-402",
        case_access_list=["CR-2026-9042"],
    )

    assert isinstance(token, str)
    assert len(token) > 50

    payload = AuthManager.decode_token(token)
    assert payload["sub"] == "officer_402"
    assert payload["role"] == SwornRoleEnum.LEAD_DETECTIVE.value
    assert payload["badge_number"] == "BADGE-402"


def test_rbac_permission_verification() -> None:
    token = AuthManager.create_access_token(
        subject="lab_tech_aris",
        role=SwornRoleEnum.LAB_EXAMINER,
        badge_number="LAB-881",
    )
    payload = AuthManager.decode_token(token)

    # Allowed roles
    assert AuthManager.verify_role_access(payload, [SwornRoleEnum.LAB_EXAMINER, SwornRoleEnum.LEAD_DETECTIVE]) is True

    # Forbidden role
    assert AuthManager.verify_role_access(payload, [SwornRoleEnum.PROSECUTOR]) is False


def test_forged_token_rejected() -> None:
    forged_token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.e30.fake_signature"
    with pytest.raises(AuthException):
        AuthManager.decode_token(forged_token)
