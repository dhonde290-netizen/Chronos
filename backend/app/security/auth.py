"""
Authentication & Role-Based Access Control (RBAC) Module for Project CHRONOS.
Manages JWT token lifecycle, role validation, and sworn officer credentials.
"""
from datetime import datetime, timedelta, timezone
from typing import Any, Optional
import jwt
import uuid
from backend.app.config import settings
from backend.app.domain.case import SwornRoleEnum


class AuthException(Exception):
    """Raised on authentication or permission failure."""
    pass


class AuthManager:
    """
    JWT Token & Sworn Role-Based Access Control Manager.
    """

    @classmethod
    def create_access_token(
        cls,
        subject: str,
        role: SwornRoleEnum,
        badge_number: str,
        case_access_list: Optional[list[str]] = None,
        expires_delta: Optional[timedelta] = None,
        token_id: Optional[str] = None,
    ) -> str:
        """
        Creates a signed JWT token containing sworn officer identity and assigned role.
        """
        now = datetime.now(timezone.utc)
        expire = now + (expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES))

        payload: dict[str, Any] = {
            "sub": subject,
            "role": role.value,
            "badge_number": badge_number,
            "jti": token_id or str(uuid.uuid4()),
            "case_access": case_access_list or ["*"],
            "iat": int(now.timestamp()),
            "exp": int(expire.timestamp()),
        }

        return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

    @classmethod
    def decode_token(cls, token: str) -> dict[str, Any]:
        """
        Decodes and verifies a JWT token. Throws AuthException if expired or forged.
        """
        try:
            payload = jwt.decode(
                token,
                settings.SECRET_KEY,
                algorithms=[settings.ALGORITHM],
                options={"require": ["sub", "role", "badge_number", "iat", "exp"]},
            )
            if not payload.get("sub") or not payload.get("badge_number"):
                raise AuthException("Invalid authentication token: identity claims are empty.")
            try:
                SwornRoleEnum(payload["role"])
            except (ValueError, TypeError):
                raise AuthException("Invalid authentication token: role claim is invalid.")
            return payload
        except jwt.ExpiredSignatureError:
            raise AuthException("Session expired: JWT signature has expired.")
        except jwt.InvalidTokenError as e:
            raise AuthException(f"Invalid authentication token: {e}")

    @classmethod
    def verify_role_access(cls, token_payload: dict[str, Any], allowed_roles: list[SwornRoleEnum]) -> bool:
        """
        Checks if the caller holds one of the required sworn roles.
        """
        user_role_str = token_payload.get("role")
        if not user_role_str:
            return False

        allowed_values = [r.value for r in allowed_roles]
        return user_role_str in allowed_values
