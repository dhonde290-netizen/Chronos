"""
API v1 Router Package for Project CHRONOS.
"""
from fastapi import APIRouter
from backend.app.api.v1.auth_routes import router as auth_router
from backend.app.api.v1.case_routes import router as case_router
from backend.app.api.v1.evidence_routes import router as evidence_router
from backend.app.api.v1.report_routes import router as report_router
from backend.app.api.v1.ws_routes import router as ws_router

api_v1_router = APIRouter()
api_v1_router.include_router(auth_router, prefix="/auth", tags=["Authentication"])
api_v1_router.include_router(case_router, prefix="/cases", tags=["Cases"])
api_v1_router.include_router(evidence_router, prefix="/evidence", tags=["Evidence & Forensics"])
api_v1_router.include_router(report_router, prefix="/reports", tags=["Court Reports & Dossiers"])
api_v1_router.include_router(ws_router, prefix="/ws", tags=["WebSockets"])

__all__ = ["api_v1_router"]
