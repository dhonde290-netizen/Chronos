"""
Unit Tests for JWT Token Creation & RBAC Role Enforcement.
"""
import pytest
from pydantic import ValidationError
from backend.app.config import Settings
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


def test_production_rejects_builtin_account_even_with_additional_accounts() -> None:
    with pytest.raises(ValidationError):
        Settings(
            _env_file=None,
            ENVIRONMENT="production",
            SECRET_KEY="unique-production-secret-key-value-123456",
            OFFICER_ACCOUNTS={
                "OFF-8821": {
                    "badge_number": "7749",
                    "passcode": "chronos2026",
                    "role": "LEAD_DETECTIVE",
                },
                "OFF-2001": {
                    "badge_number": "2001",
                    "passcode": "a-different-long-passcode",
                    "role": "FIRST_RESPONDER",
                },
            },
        )
