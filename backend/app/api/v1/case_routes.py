"""
Case Management REST Endpoints.
"""
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from backend.app.domain import Case, IncidentTypeEnum, SwornRoleEnum
from backend.app.api.deps import get_orchestrator, require_roles, get_db_session
from backend.app.orchestration import MasterOrchestrator
from backend.app.db import CaseRepository
from sqlalchemy.ext.asyncio import AsyncSession

router = APIRouter()


class CaseCreateRequest(BaseModel):
    case_number: str
    title: str
    incident_type: IncidentTypeEnum | str = IncidentTypeEnum.OTHER
    description: str = ""
    lead_investigator_id: str = "OFF-8821"
    incident_location: dict[str, Any] = {"address": "Unknown", "lat": 0.0, "lng": 0.0}


class CaseSealRequest(BaseModel):
    attestation_signature: str


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_case(
    req: CaseCreateRequest,
    orchestrator: MasterOrchestrator = Depends(get_orchestrator),
    user: dict[str, Any] = Depends(require_roles([
        SwornRoleEnum.FIRST_RESPONDER,
        SwornRoleEnum.LEAD_DETECTIVE,
        SwornRoleEnum.LAB_EXAMINER,
        SwornRoleEnum.PROSECUTOR,
    ])),
    db: AsyncSession = Depends(get_db_session),
) -> dict[str, Any]:
    """Registers a new criminal case investigation (persisted to DB)."""
    repo = CaseRepository(db)
    existing = await repo.get_by_case_number(req.case_number)
    if existing:
        return existing.to_dict()

    try:
        inc_type = IncidentTypeEnum(req.incident_type)
    except Exception:
        inc_type = IncidentTypeEnum.OTHER

    case = Case(
        case_number=req.case_number,
        title=req.title,
        incident_type=inc_type,
        description=req.description,
        lead_investigator_id=req.lead_investigator_id,
        incident_location=req.incident_location,
    )
    case_orm = await orchestrator.register_case_db(case, db)
    return case_orm.to_dict()


@router.get("/")
async def list_cases(
    orchestrator: MasterOrchestrator = Depends(get_orchestrator),
    user: dict[str, Any] = Depends(require_roles([
        SwornRoleEnum.FIRST_RESPONDER,
        SwornRoleEnum.LEAD_DETECTIVE,
        SwornRoleEnum.LAB_EXAMINER,
        SwornRoleEnum.PROSECUTOR,
    ])),
    db: AsyncSession = Depends(get_db_session),
) -> list[dict[str, Any]]:
    """Lists all cases from the database."""
    repo = CaseRepository(db)
    return [c.to_dict() for c in await repo.list_all()]


@router.get("/{case_number}")
async def get_case(
    case_number: str,
    user: dict[str, Any] = Depends(require_roles([
        SwornRoleEnum.FIRST_RESPONDER,
        SwornRoleEnum.LEAD_DETECTIVE,
        SwornRoleEnum.LAB_EXAMINER,
        SwornRoleEnum.PROSECUTOR,
    ])),
    db: AsyncSession = Depends(get_db_session),
) -> dict[str, Any]:
    """Retrieves a single case from the database."""
    repo = CaseRepository(db)
    case_orm = await repo.get_by_case_number(case_number)
    if not case_orm:
        raise HTTPException(status_code=404, detail="Case not found.")
    return case_orm.to_dict()


@router.post("/{case_number}/seal")
async def seal_case_for_court(
    case_number: str,
    req: CaseSealRequest,
    orchestrator: MasterOrchestrator = Depends(get_orchestrator),
    user: dict[str, Any] = Depends(require_roles([SwornRoleEnum.PROSECUTOR, SwornRoleEnum.LEAD_DETECTIVE])),
    db: AsyncSession = Depends(get_db_session),
) -> dict[str, Any]:
    """Seals a case for courtroom presentation — persisted to DB."""
    repo = CaseRepository(db)
    case_orm = await repo.get_by_case_number(case_number)
    if not case_orm:
        raise HTTPException(status_code=404, detail="Case not found.")

    merkle_root = orchestrator.merkle_dag.get_root_hash()
    if not merkle_root:
        raise HTTPException(status_code=400, detail="Cannot seal case with empty Merkle DAG.")

    sealed = await repo.seal_for_court(
        case_number=case_number,
        attestation_signature=req.attestation_signature,
        merkle_root=merkle_root,
    )
    # Keep in-memory cache in sync
    if case_number in orchestrator.cases:
        orchestrator.cases[case_number].seal_case_for_court(
            attestation_signature=req.attestation_signature,
            merkle_root=merkle_root,
        )
    if not sealed:
        raise HTTPException(status_code=404, detail="Case could not be sealed.")
    return sealed.to_dict()
