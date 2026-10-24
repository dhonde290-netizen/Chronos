"""
Court Dossier & PDF Generation Endpoints.
Persisted to and grounded in PostgreSQL / SQLite database.
"""
from typing import Any
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.domain import SwornRoleEnum
from backend.app.api.deps import get_orchestrator, require_roles, get_db_session
from backend.app.orchestration import MasterOrchestrator
from backend.app.reporting import ForensicDossierGenerator
from backend.app.db.repositories import CaseRepository, EvidenceRepository

router = APIRouter()


class GenerateReportRequest(BaseModel):
    case_number: str
    attestation_signature: str = "ECDSA_COURT_ATTESTATION_DEFAULT_SIG"


@router.post("/generate-dossier")
async def generate_dossier(
    req: GenerateReportRequest,
    orchestrator: MasterOrchestrator = Depends(get_orchestrator),
    user: dict[str, Any] = Depends(require_roles([SwornRoleEnum.PROSECUTOR, SwornRoleEnum.LEAD_DETECTIVE, SwornRoleEnum.LAB_EXAMINER])),
    db: AsyncSession = Depends(get_db_session),
) -> dict[str, Any]:
    """
    Builds a court-admissible PDF dossier using database persisted records.
    """
    case_repo = CaseRepository(db)
    ev_repo = EvidenceRepository(db)

    case = orchestrator.cases.get(req.case_number)
    case_orm = await case_repo.get_by_case_number(req.case_number)

    if not case and not case_orm:
        raise HTTPException(status_code=404, detail=f"Case #{req.case_number} not found.")

    case_data = case.to_dict() if case else case_orm.to_dict()
    case_id = str(case.id) if case else case_orm.id

    # Retrieve all evidence items from DB (authoritative)
    db_items = await ev_repo.list_by_case(case_id)
    evidence_list = [it.to_dict() for it in db_items]
    if not evidence_list and case:
        evidence_list = [ev.to_dict() for ev in case.evidence_catalog.values()]

    # Retrieve timeline events from DB
    db_timeline = await ev_repo.list_timeline_by_case(case_id)
    timeline_list = [t.to_dict() for t in db_timeline]
    if not timeline_list:
        timeline_list = [e.to_dict() for e in orchestrator.timeline_events]

    merkle_root = (
        (case_orm.merkle_root_hash if case_orm else None)
        or orchestrator.merkle_dag.get_root_hash()
        or "0" * 64
    )

    pdf_path = ForensicDossierGenerator.generate_court_dossier_pdf(
        case_data=case_data,
        evidence_items=evidence_list,
        timeline_events=timeline_list,
        merkle_root_hash=merkle_root,
        attestation_signature=req.attestation_signature,
        sworn_officer=user.get("sub", "Lead Investigator"),
    )

    return {
        "status": "success",
        "case_number": req.case_number,
        "pdf_file_path": str(pdf_path),
        "merkle_root_hash": merkle_root,
        "items_included": len(evidence_list),
        "timeline_events_included": len(timeline_list),
    }


@router.get("/download/{case_number}")
async def download_dossier(
    case_number: str,
    orchestrator: MasterOrchestrator = Depends(get_orchestrator),
    user: dict[str, Any] = Depends(require_roles([
        SwornRoleEnum.FIRST_RESPONDER,
        SwornRoleEnum.LEAD_DETECTIVE,
        SwornRoleEnum.LAB_EXAMINER,
        SwornRoleEnum.PROSECUTOR,
    ])),
    db: AsyncSession = Depends(get_db_session),
) -> FileResponse:
    """
    Downloads generated court PDF file.
    """
    case_repo = CaseRepository(db)
    ev_repo = EvidenceRepository(db)

    case = orchestrator.cases.get(case_number)
    case_orm = await case_repo.get_by_case_number(case_number)

    if not case and not case_orm:
        raise HTTPException(status_code=404, detail="Case not found.")

    case_data = case.to_dict() if case else case_orm.to_dict()
    case_id = str(case.id) if case else case_orm.id

    db_items = await ev_repo.list_by_case(case_id)
    evidence_list = [it.to_dict() for it in db_items]
    if not evidence_list and case:
        evidence_list = [ev.to_dict() for ev in case.evidence_catalog.values()]

    db_timeline = await ev_repo.list_timeline_by_case(case_id)
    timeline_list = [t.to_dict() for t in db_timeline]
    if not timeline_list:
        timeline_list = [e.to_dict() for e in orchestrator.timeline_events]

    merkle_root = (
        (case_orm.merkle_root_hash if case_orm else None)
        or orchestrator.merkle_dag.get_root_hash()
        or "0" * 64
    )

    attestation = (
        (case.court_attestation_signature if case else None)
        or (case_orm.court_attestation_signature if case_orm else None)
        or "SIG_SEALED_EXHIBIT"
    )

    pdf_path = ForensicDossierGenerator.generate_court_dossier_pdf(
        case_data=case_data,
        evidence_items=evidence_list,
        timeline_events=timeline_list,
        merkle_root_hash=merkle_root,
        attestation_signature=attestation,
        sworn_officer=user.get("sub", "Examiner"),
    )

    return FileResponse(
        path=pdf_path,
        filename=f"{case_number}_Court_Dossier.pdf",
        media_type="application/pdf",
    )
