"""
Court Dossier & PDF Generation Endpoints.
"""
from typing import Any
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel
from backend.app.domain import SwornRoleEnum
from backend.app.api.deps import get_orchestrator, require_roles
from backend.app.orchestration import MasterOrchestrator
from backend.app.reporting import ForensicDossierGenerator

router = APIRouter()


class GenerateReportRequest(BaseModel):
    case_number: str
    attestation_signature: str = "ECDSA_COURT_ATTESTATION_DEFAULT_SIG"


@router.post("/generate-dossier")
async def generate_dossier(
    req: GenerateReportRequest,
    orchestrator: MasterOrchestrator = Depends(get_orchestrator),
    user: dict[str, Any] = Depends(require_roles([SwornRoleEnum.PROSECUTOR, SwornRoleEnum.LEAD_DETECTIVE, SwornRoleEnum.LAB_EXAMINER])),
) -> dict[str, Any]:
    """
    Builds a court-admissible PDF dossier.
    """
    case = orchestrator.cases.get(req.case_number)
    if not case:
        raise HTTPException(status_code=404, detail=f"Case #{req.case_number} not found.")

    evidence_list = [ev.to_dict() for ev in case.evidence_catalog.values()]
    timeline_list = [e.to_dict() for e in orchestrator.timeline_events]
    merkle_root = orchestrator.merkle_dag.get_root_hash() or "0" * 64

    pdf_path = ForensicDossierGenerator.generate_court_dossier_pdf(
        case_data=case.to_dict(),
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
) -> FileResponse:
    """
    Downloads generated court PDF file.
    """
    case = orchestrator.cases.get(case_number)
    if not case:
        raise HTTPException(status_code=404, detail="Case not found.")

    # Generate fresh if not exists
    evidence_list = [ev.to_dict() for ev in case.evidence_catalog.values()]
    timeline_list = [e.to_dict() for e in orchestrator.timeline_events]
    merkle_root = orchestrator.merkle_dag.get_root_hash() or "0" * 64

    pdf_path = ForensicDossierGenerator.generate_court_dossier_pdf(
        case_data=case.to_dict(),
        evidence_items=evidence_list,
        timeline_events=timeline_list,
        merkle_root_hash=merkle_root,
        attestation_signature=case.court_attestation_signature or "SIG_SEALED_EXHIBIT",
        sworn_officer=user.get("sub", "Examiner"),
    )

    return FileResponse(
        path=pdf_path,
        filename=f"{case_number}_Court_Dossier.pdf",
        media_type="application/pdf",
    )
