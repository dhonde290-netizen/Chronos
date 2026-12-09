"""
Case Management REST Endpoints.
"""
from typing import Any
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status, Body, Response
from pydantic import BaseModel, ConfigDict, Field
from backend.app.domain import Case, IncidentTypeEnum, SwornRoleEnum
from backend.app.api.deps import get_orchestrator, require_roles, get_db_session
from backend.app.orchestration import MasterOrchestrator
from backend.app.db import CaseRepository, SuspectRepository
from sqlalchemy.ext.asyncio import AsyncSession

router = APIRouter()


class CaseCreateRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    case_number: str
    title: str
    incident_type: IncidentTypeEnum | str = IncidentTypeEnum.OTHER
    description: str = ""
    lead_investigator_id: str = "OFF-8821"
    assigned_team: list[str] | None = None
    incident_datetime: datetime | None = None
    case_metadata: dict[str, Any] = Field(default_factory=dict, alias="metadata")
    incident_location: dict[str, Any] = Field(default_factory=lambda: {"address": "Unknown", "lat": 0.0, "lng": 0.0})


class CaseSealRequest(BaseModel):
    attestation_signature: str


class SuspectProfile(BaseModel):
    model_config = ConfigDict(extra="allow")
    id: str
    name: str


def _suspect_roles():
    return [SwornRoleEnum.FIRST_RESPONDER, SwornRoleEnum.LEAD_DETECTIVE, SwornRoleEnum.LAB_EXAMINER, SwornRoleEnum.PROSECUTOR]


@router.get("/{case_number}/suspects")
async def list_suspects(
    case_number: str,
    user: dict[str, Any] = Depends(require_roles(_suspect_roles())),
    db: AsyncSession = Depends(get_db_session),
) -> list[dict[str, Any]]:
    case = await CaseRepository(db).get_by_case_number(case_number)
    if not case:
        raise HTTPException(status_code=404, detail="Case not found.")
    return [suspect.to_dict() for suspect in await SuspectRepository(db).list_for_case(case.id)]


@router.put("/{case_number}/suspects/{suspect_id}")
async def save_suspect(
    case_number: str,
    suspect_id: str,
    profile: SuspectProfile,
    user: dict[str, Any] = Depends(require_roles(_suspect_roles())),
    db: AsyncSession = Depends(get_db_session),
) -> dict[str, Any]:
    if profile.id != suspect_id:
        raise HTTPException(status_code=422, detail="Suspect id in the URL must match the profile.")
    case = await CaseRepository(db).get_by_case_number(case_number)
    if not case:
        raise HTTPException(status_code=404, detail="Case not found.")
    saved = await SuspectRepository(db).save(case, suspect_id, profile.model_dump())
    return saved.to_dict()


@router.delete("/{case_number}/suspects/{suspect_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_suspect(
    case_number: str,
    suspect_id: str,
    user: dict[str, Any] = Depends(require_roles(_suspect_roles())),
    db: AsyncSession = Depends(get_db_session),
) -> Response:
    case = await CaseRepository(db).get_by_case_number(case_number)
    if not case:
        raise HTTPException(status_code=404, detail="Case not found.")
    suspect = await SuspectRepository(db).get_for_case(case.id, suspect_id)
    if not suspect:
        raise HTTPException(status_code=404, detail="Suspect not found in this case.")
    await SuspectRepository(db).delete(suspect)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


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
        assigned_team=req.assigned_team,
        incident_datetime=req.incident_datetime,
        metadata=req.case_metadata,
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
    cases = await repo.list_all()
    return [{**c.to_dict(), "evidence_count": len(c.evidence_items)} for c in cases]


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


@router.delete("/{case_number}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_case(
    case_number: str,
    orchestrator: MasterOrchestrator = Depends(get_orchestrator),
    user: dict[str, Any] = Depends(require_roles([SwornRoleEnum.LEAD_DETECTIVE, SwornRoleEnum.PROSECUTOR])),
    db: AsyncSession = Depends(get_db_session),
) -> Response:
    """Deletes a case and its cascaded records from the database."""
    repo = CaseRepository(db)
    case_orm = await repo.get_by_case_number(case_number)
    if not case_orm:
        case_orm = await repo.get_by_id(case_number)
    if not case_orm:
        raise HTTPException(status_code=404, detail="Case not found.")
    orchestrator.cases.pop(case_orm.case_number, None)
    await repo.delete(case_orm)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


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
