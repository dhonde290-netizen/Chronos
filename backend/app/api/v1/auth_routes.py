"""
Authentication Endpoints for Sworn Law Enforcement Personnel.
"""
import hmac
import uuid
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.domain.case import SwornRoleEnum
from backend.app.api.deps import get_current_user, get_db_session, require_roles
from backend.app.db.models import AuthenticationEventORM, OfficerORM
from backend.app.db.repositories.authentication_repository import AuthenticationAuditRepository
from backend.app.security.auth import AuthManager
from backend.app.security.passwords import verify_passcode

router = APIRouter()


class LoginRequest(BaseModel):
    officer_id: str = Field(min_length=1, max_length=128)
    badge_number: str = Field(min_length=1, max_length=64)
    role: SwornRoleEnum
    passcode: str = Field(min_length=1, max_length=256)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    officer_id: str
    badge_number: str


@router.post("/token", response_model=TokenResponse)
async def login_for_access_token(
    req: LoginRequest,
    request: Request,
    db: AsyncSession = Depends(get_db_session),
) -> dict[str, Any]:
    """
    Issues a sworn JWT session token.
    """
    officer_id = req.officer_id.strip().upper()
    badge_number = req.badge_number.strip()
    result = await db.execute(select(OfficerORM).where(OfficerORM.officer_id == officer_id))
    account = result.scalar_one_or_none()

    async def record_event(
        event_type: str,
        *,
        assigned_role: str | None = None,
        requested_role: str | None = None,
        failure_reason: str | None = None,
        session_id: str | None = None,
    ) -> None:
        client_ip = request.client.host if request.client else None
        user_agent = request.headers.get("user-agent")
        repository = AuthenticationAuditRepository(db)
        await repository.record(AuthenticationEventORM(
            officer_id=officer_id,
            badge_number=badge_number,
            assigned_role=assigned_role,
            requested_role=requested_role,
            event_type=event_type,
            failure_reason=failure_reason,
            session_id=session_id,
            client_ip=client_ip,
            user_agent=user_agent[:512] if user_agent else None,
        ))
        # Commit the audit record before issuing a token or returning a denial.
        await db.commit()

    if (
        account is None
        or not account.is_active
        or not hmac.compare_digest(badge_number, account.badge_number)
        or not verify_passcode(req.passcode, account.passcode_hash)
    ):
        await record_event(
            "LOGIN_FAILURE",
            requested_role=req.role.value,
            failure_reason="INVALID_CREDENTIALS",
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid officer credentials or authorization passcode.",
        )

    assigned_role = SwornRoleEnum(account.role)
    if req.role != assigned_role:
        await record_event(
            "LOGIN_FAILURE",
            assigned_role=assigned_role.value,
            requested_role=req.role.value,
            failure_reason="ROLE_NOT_ASSIGNED",
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This officer is not assigned the selected sworn role.",
        )

    session_id = str(uuid.uuid4())
    token = AuthManager.create_access_token(
        subject=officer_id,
        role=assigned_role,
        badge_number=badge_number,
        token_id=session_id,
    )
    await record_event(
        "LOGIN_SUCCESS",
        assigned_role=assigned_role.value,
        requested_role=req.role.value,
        session_id=session_id,
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "role": assigned_role.value,
        "officer_id": officer_id,
        "badge_number": badge_number,
    }


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(
    request: Request,
    user: dict[str, Any] = Depends(get_current_user),
    db: AsyncSession = Depends(get_db_session),
) -> Response:
    session_id = user.get("jti")
    if session_id:
        await AuthenticationAuditRepository(db).record(AuthenticationEventORM(
            officer_id=user.get("sub"),
            badge_number=user.get("badge_number"),
            assigned_role=user.get("role"),
            event_type="LOGOUT",
            session_id=session_id,
            client_ip=request.client.host if request.client else None,
            user_agent=request.headers.get("user-agent", "")[:512] or None,
        ))
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/audit")
async def list_authentication_audit(
    limit: int = Query(default=100, ge=1, le=500),
    offset: int = Query(default=0, ge=0),
    _: dict[str, Any] = Depends(require_roles([SwornRoleEnum.LEAD_DETECTIVE, SwornRoleEnum.VAULT_CUSTODIAN])),
    db: AsyncSession = Depends(get_db_session),
) -> list[dict[str, Any]]:
    events = await AuthenticationAuditRepository(db).list_recent(limit=limit, offset=offset)
    return [event.to_dict() for event in events]
