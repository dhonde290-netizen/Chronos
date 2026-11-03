"""
FastAPI Dependencies for Authentication & Sworn Role Access Control.
"""
from typing import Annotated, Any, Callable, Coroutine
from fastapi import Depends, HTTPException, Header, status
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.domain.case import SwornRoleEnum
from backend.app.security.auth import AuthManager, AuthException
from backend.app.orchestration.orchestrator import MasterOrchestrator
from backend.app.db.session import get_db_session
from backend.app.db.repositories.authentication_repository import AuthenticationAuditRepository

__all__ = [
    "get_orchestrator",
    "get_current_user",
    "require_roles",
    "get_db_session",
]

# Global singleton orchestrator for application lifecycle
_master_orchestrator = MasterOrchestrator()


def get_orchestrator() -> MasterOrchestrator:
    return _master_orchestrator


async def get_current_user(
    authorization: Annotated[str | None, Header()] = None,
    db: AsyncSession = Depends(get_db_session),
) -> dict[str, Any]:
    """
    Extracts and verifies Bearer JWT token from Authorization header.
    """
    parts = authorization.split() if authorization else []
    if len(parts) != 2 or parts[0].lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid Bearer authentication token.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = parts[1]
    try:
        payload = AuthManager.decode_token(token)
        session_id = payload.get("jti")
        if session_id and await AuthenticationAuditRepository(db).is_session_logged_out(session_id):
            raise AuthException("Session has been logged out.")
        return payload
    except AuthException as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e),
            headers={"WWW-Authenticate": "Bearer"},
        )


def require_roles(allowed_roles: list[SwornRoleEnum]) -> Callable[..., Coroutine[Any, Any, dict[str, Any]]]:
    """
    Enforces that the current authenticated user has one of the allowed sworn roles.
    """
    async def role_checker(current_user: Annotated[dict[str, Any], Depends(get_current_user)]) -> dict[str, Any]:
        if not AuthManager.verify_role_access(current_user, allowed_roles):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Required roles: {[r.value for r in allowed_roles]}.",
            )
        return current_user

    return role_checker
