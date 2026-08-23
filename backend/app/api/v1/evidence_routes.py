"""
Evidence Ingestion, Timeline & Crime Graph REST Endpoints.
"""
from typing import Any, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from backend.app.domain import (
    CustodyStateEnum, EvidenceTypeEnum,
    PhysicalEvidence, WeaponEvidence, WeaponTypeEnum,
    BiologicalEvidence, BiologicalSampleTypeEnum, DonorClassificationEnum,
    CCTVVideoEvidence, SwornRoleEnum,
)
from backend.app.api.deps import get_orchestrator, require_roles, get_db_session
from backend.app.orchestration import MasterOrchestrator
from backend.app.reasoning import CausalActionSequencer, GraphRAGPromptBuilder, SMTPhysicsSolver
from sqlalchemy.ext.asyncio import AsyncSession

router = APIRouter()


class WeaponIngestRequest(BaseModel):
    case_number: str
    evidence_tag: str
    description: str
    weapon_type: WeaponTypeEnum
    caliber: Optional[str] = None
    serial_number: Optional[str] = None
    registered_owner: Optional[str] = None
    tamper_bag_barcode: str = "TBAG-DEFAULT-01"
    gps_latitude: float = 0.0
    gps_longitude: float = 0.0


class DNAIngestRequest(BaseModel):
    case_number: str
    evidence_tag: str
    description: str
    sample_type: BiologicalSampleTypeEnum
    donor_classification: DonorClassificationEnum = DonorClassificationEnum.UNKNOWN
    codis_match_id: Optional[str] = None
    cold_chain_temp_celsius: float = -22.0
    tamper_bag_barcode: str = "TBAG-DNA-01"
    gps_latitude: float = 0.0
    gps_longitude: float = 0.0


@router.post("/weapon", status_code=status.HTTP_201_CREATED)
async def ingest_weapon(
    req: WeaponIngestRequest,
    orchestrator: MasterOrchestrator = Depends(get_orchestrator),
    user: dict[str, Any] = Depends(require_roles([SwornRoleEnum.FIRST_RESPONDER, SwornRoleEnum.LEAD_DETECTIVE, SwornRoleEnum.LAB_EXAMINER])),
    db: AsyncSession = Depends(get_db_session),
) -> dict[str, Any]:
    """Ingests physical weapon evidence and persists to DB."""
    case = orchestrator.cases.get(req.case_number)
    if not case:
        raise HTTPException(status_code=404, detail=f"Case #{req.case_number} not found.")

    evidence = WeaponEvidence(
        evidence_tag=req.evidence_tag,
        case_id=case.id,
        description=req.description,
        collected_by=user.get("sub", "OFFICER"),
        gps_latitude=req.gps_latitude,
        gps_longitude=req.gps_longitude,
        weapon_type=req.weapon_type,
        caliber=req.caliber,
        serial_number=req.serial_number,
        registered_owner=req.registered_owner,
        tamper_bag_barcode=req.tamper_bag_barcode,
    )
    return await orchestrator.ingest_evidence(evidence, db=db)


@router.post("/dna", status_code=status.HTTP_201_CREATED)
async def ingest_dna(
    req: DNAIngestRequest,
    orchestrator: MasterOrchestrator = Depends(get_orchestrator),
    user: dict[str, Any] = Depends(require_roles([SwornRoleEnum.FIRST_RESPONDER, SwornRoleEnum.LEAD_DETECTIVE, SwornRoleEnum.LAB_EXAMINER])),
    db: AsyncSession = Depends(get_db_session),
) -> dict[str, Any]:
    """Ingests biological DNA evidence with cold-chain verification and persists to DB."""
    case = orchestrator.cases.get(req.case_number)
    if not case:
        raise HTTPException(status_code=404, detail=f"Case #{req.case_number} not found.")

    evidence = BiologicalEvidence(
        evidence_tag=req.evidence_tag,
        case_id=case.id,
        description=req.description,
        collected_by=user.get("sub", "OFFICER"),
        gps_latitude=req.gps_latitude,
        gps_longitude=req.gps_longitude,
        sample_type=req.sample_type,
        donor_classification=req.donor_classification,
        codis_match_id=req.codis_match_id,
        cold_chain_temp_celsius=req.cold_chain_temp_celsius,
        tamper_bag_barcode=req.tamper_bag_barcode,
    )
    return await orchestrator.ingest_evidence(evidence, db=db)


@router.get("/timeline")
async def get_timeline(
    orchestrator: MasterOrchestrator = Depends(get_orchestrator),
    user: dict[str, Any] = Depends(require_roles([
        SwornRoleEnum.FIRST_RESPONDER,
        SwornRoleEnum.LEAD_DETECTIVE,
        SwornRoleEnum.LAB_EXAMINER,
        SwornRoleEnum.PROSECUTOR,
    ])),
) -> list[dict[str, Any]]:
    """
    Returns unified chronological timeline from K-Way Min-Heap.
    """
    return orchestrator.get_unified_timeline()


@router.get("/graph")
async def get_crime_graph(
    orchestrator: MasterOrchestrator = Depends(get_orchestrator),
    user: dict[str, Any] = Depends(require_roles([
        SwornRoleEnum.FIRST_RESPONDER,
        SwornRoleEnum.LEAD_DETECTIVE,
        SwornRoleEnum.LAB_EXAMINER,
        SwornRoleEnum.PROSECUTOR,
    ])),
) -> dict[str, Any]:
    """
    Returns full Heterogeneous Temporal Crime Graph (HT-FG).
    """
    return orchestrator.crime_graph.to_dict()


@router.get("/trajectory")
async def get_causal_trajectory(
    interpolate_blindspots: bool = True,
    orchestrator: MasterOrchestrator = Depends(get_orchestrator),
    user: dict[str, Any] = Depends(require_roles([
        SwornRoleEnum.FIRST_RESPONDER,
        SwornRoleEnum.LEAD_DETECTIVE,
        SwornRoleEnum.LAB_EXAMINER,
        SwornRoleEnum.PROSECUTOR,
    ])),
) -> list[dict[str, Any]]:
    """
    Synthesizes causal movie-script action trajectory.
    """
    events = orchestrator.timeline_events
    trajectory = CausalActionSequencer.reconstruct_trajectory(events)
    if interpolate_blindspots:
        trajectory = CausalActionSequencer.interpolate_blindspots(trajectory)
    return [step.to_dict() for step in trajectory]


@router.get("/graphrag-context/{case_number}")
async def get_graphrag_context(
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
    Generates hallucination-free GraphRAG context with 100% citation grounding.
    """
    case = orchestrator.cases.get(case_number)
    if not case:
        raise HTTPException(status_code=404, detail="Case not found.")

    return GraphRAGPromptBuilder.build_grounded_context(
        case_title=case.title,
        case_number=case.case_number,
        graph=orchestrator.crime_graph,
        timeline_events=orchestrator.timeline_events,
    )
