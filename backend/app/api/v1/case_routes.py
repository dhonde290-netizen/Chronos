"""
Case Management REST Endpoints.
"""
from datetime import datetime, timezone
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from backend.app.domain import Case, CaseStatusEnum, IncidentTypeEnum, SwornRoleEnum
from backend.app.api.deps import get_orchestrator, require_roles
from backend.app.orchestration import MasterOrchestrator

router = APIRouter()


class CaseCreateRequest(BaseModel):
    case_number: str
    title: str
    incident_type: IncidentTypeEnum
    description: str = ""
    lead_investigator_id: str
    incident_location: dict[str, Any] = {"address": "Unknown", "lat": 0.0, "lng": 0.0}


class CaseSealRequest(BaseModel):
    attestation_signature: str


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_case(
    req: CaseCreateRequest,
    orchestrator: MasterOrchestrator = Depends(get_orchestrator),
    user: dict[str, Any] = Depends(require_roles([SwornRoleEnum.LEAD_DETECTIVE, SwornRoleEnum.PROSECUTOR])),
) -> dict[str, Any]:
    """
    Registers a new criminal case investigation.
    """
    if req.case_number in orchestrator.cases:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Case #{req.case_number} already registered.",
        )

    case = Case(
        case_number=req.case_number,
        title=req.title,
        incident_type=req.incident_type,
        description=req.description,
        lead_investigator_id=req.lead_investigator_id,
        incident_location=req.incident_location,
    )
    orchestrator.register_case(case)
    return case.to_dict()


@router.get("/")
async def list_cases(
    orchestrator: MasterOrchestrator = Depends(get_orchestrator),
    user: dict[str, Any] = Depends(require_roles([
        SwornRoleEnum.FIRST_RESPONDER,
        SwornRoleEnum.LEAD_DETECTIVE,
        SwornRoleEnum.LAB_EXAMINER,
        SwornRoleEnum.PROSECUTOR,
    ])),
) -> list[dict[str, Any]]:
    """
    Lists all active and archived cases.
    """
    return [c.to_dict() for c in orchestrator.cases.values()]


@router.get("/{case_number}")
async def get_case(
    case_number: str,
    orchestrator: MasterOrchestrator = Depends(get_orchestrator),
    user: dict[str, Any] = Depends(require_roles([
        SwornRoleEnum.FIRST_RESPONDER,
        SwornRoleEnum.LEAD_DETECTIVE,
        SwornRoleEnum.LAB_EXAMINER,
        SwornRoleEnum.PROSECUTOR,
    ])),
) -> dict[str, Any]:
    """
    Retrieves case details by case number.
    """
    case = orchestrator.cases.get(case_number)
    if not case:
        raise HTTPException(status_code=404, detail="Case not found.")
    return case.to_dict()


@router.post("/{case_number}/seal")
async def seal_case_for_court(
    case_number: str,
    req: CaseSealRequest,
    orchestrator: MasterOrchestrator = Depends(get_orchestrator),
    user: dict[str, Any] = Depends(require_roles([SwornRoleEnum.PROSECUTOR, SwornRoleEnum.LEAD_DETECTIVE])),
) -> dict[str, Any]:
    """
    Seals a case for court presentation with Merkle root and digital signature.
    """
    case = orchestrator.cases.get(case_number)
    if not case:
        raise HTTPException(status_code=404, detail="Case not found.")

    merkle_root = orchestrator.merkle_dag.get_root_hash()
    if not merkle_root:
        raise HTTPException(status_code=400, detail="Cannot seal case with empty Merkle DAG.")

    case.seal_case_for_court(
        attestation_signature=req.attestation_signature,
        merkle_root=merkle_root,
    )
    return case.to_dict()
