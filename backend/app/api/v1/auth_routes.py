"""
Authentication Endpoints for Sworn Law Enforcement Personnel.
"""
from typing import Any
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from backend.app.domain.case import SwornRoleEnum
from backend.app.security.auth import AuthManager

router = APIRouter()


class LoginRequest(BaseModel):
    officer_id: str
    badge_number: str
    role: SwornRoleEnum
    passcode: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    officer_id: str
    badge_number: str


@router.post("/token", response_model=TokenResponse)
async def login_for_access_token(req: LoginRequest) -> dict[str, Any]:
    """
    Issues a sworn JWT session token.
    """
    if req.passcode != "chronos2026":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid officer credentials or authorization passcode.",
        )

    token = AuthManager.create_access_token(
        subject=req.officer_id,
        role=req.role,
        badge_number=req.badge_number,
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "role": req.role.value,
        "officer_id": req.officer_id,
        "badge_number": req.badge_number,
    }
