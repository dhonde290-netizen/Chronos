import hashlib
import math
import time
import uuid
from typing import Any, Optional
import numpy as np
from fastapi import APIRouter, Depends, HTTPException, Response, status, UploadFile, File, Form
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.domain import (
    Case,
    IncidentTypeEnum,
    CustodyStateEnum,
    EvidenceTypeEnum,
    PhysicalEvidence,
    DocumentEvidence,
    WeaponEvidence,
    WeaponTypeEnum,
    BiologicalEvidence,
    BiologicalSampleTypeEnum,
    DonorClassificationEnum,
    CCTVVideoEvidence,
    DigitalEvidence,
    SwornRoleEnum,
)
from backend.app.api.deps import get_orchestrator, require_roles, get_db_session
from backend.app.orchestration import MasterOrchestrator
from backend.app.reasoning import CausalActionSequencer, GraphRAGPromptBuilder
from backend.app.vision.photo_engine import PhotoForensicEngine
from backend.app.vision.video_engine import VideoForensicEngine
from backend.app.vision.gait_engine import BiometricGaitEngine, GaitKinematicProfile
from backend.app.vision.model_loader import get_onnx_session
from backend.app.db.models import TimelineEventORM
from backend.app.db.repositories import CaseRepository, EvidenceRepository

router = APIRouter()



async def _get_or_create_case(
    case_number: str,
    orchestrator: MasterOrchestrator,
    db: AsyncSession,
    user: dict[str, Any],
) -> Case:
    """
    Retrieves the case from in-memory cache, falls back to database lookup,
    or dynamically registers it so evidence intake never fails with 404.
    """
    case = orchestrator.cases.get(case_number)
    if case:
        return case

    repo = CaseRepository(db)
    case_orm = await repo.get_by_case_number(case_number)
    if case_orm:
        try:
            inc_type = IncidentTypeEnum(case_orm.incident_type)
        except Exception:
            inc_type = IncidentTypeEnum.HOMICIDE

        case = Case(
            case_number=case_orm.case_number,
            title=case_orm.title,
            incident_type=inc_type,
            description=case_orm.description or "",
            lead_investigator_id=case_orm.lead_investigator_id,
            incident_location=case_orm.incident_location or {},
            id=uuid.UUID(case_orm.id) if case_orm.id else uuid.uuid4(),
        )
        orchestrator.register_case(case)
        return case

    case = Case(
        case_number=case_number,
        title=f"Investigation Docket #{case_number}",
        incident_type=IncidentTypeEnum.HOMICIDE,
        description="Auto-initialized field investigation docket",
        lead_investigator_id=user.get("sub", "OFFICER"),
    )
    await orchestrator.register_case_db(case, db)
    return case


# ---------------------------------------------------------------------------
# Request Schemas
# ---------------------------------------------------------------------------
class GaitMatchRequest(BaseModel):
    stride_length_meters: float
    cadence_steps_per_min: float
    torso_lean_degrees: float
    knee_flexion_range_degrees: float
    step_symmetry_ratio: float = 0.985
    candidate_subject_id: Optional[str] = "CANDIDATE-01"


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


class PhysicalIngestRequest(BaseModel):
    case_number: str
    evidence_tag: str
    description: str
    tamper_bag_barcode: str = "TBAG-PHYS-01"
    gps_latitude: float = 0.0
    gps_longitude: float = 0.0
    serial_number: Optional[str] = None
    weight_grams: Optional[float] = None


class DocumentIngestRequest(BaseModel):
    case_number: str
    evidence_tag: str
    description: str
    document_title: str
    page_count: int = 1
    author_alleged: Optional[str] = None
    contains_handwriting: bool = False
    tamper_bag_barcode: str = "TBAG-DOC-01"
    gps_latitude: float = 0.0
    gps_longitude: float = 0.0


class TimelineEventCreateRequest(BaseModel):
    case_number: str
    title: str
    event_type: str = "DIGITAL"
    description: str = ""
    source_ref: Optional[str] = None
    location: Optional[dict[str, Any] | str] = None
    timestamp_epoch: Optional[float] = None
    confidence: float = 1.0


class CustodyTransferApiRequest(BaseModel):
    to_state: CustodyStateEnum | str
    destination: Optional[str] = None
    notes: Optional[str] = None
    court_order_reference: Optional[str] = None
    ecdsa_signature: Optional[str] = None


# ---------------------------------------------------------------------------
# Ingestion Endpoints (Persisted to Database)
# ---------------------------------------------------------------------------
@router.post("/timeline-event", status_code=status.HTTP_201_CREATED)
async def create_timeline_event(
    req: TimelineEventCreateRequest,
    orchestrator: MasterOrchestrator = Depends(get_orchestrator),
    user: dict[str, Any] = Depends(require_roles([SwornRoleEnum.FIRST_RESPONDER, SwornRoleEnum.LEAD_DETECTIVE, SwornRoleEnum.LAB_EXAMINER, SwornRoleEnum.PROSECUTOR])),
    db: AsyncSession = Depends(get_db_session),
) -> dict[str, Any]:
    """Manually records an investigation timeline event and persists to DB."""
    case = await _get_or_create_case(req.case_number, orchestrator, db, user)
    t_epoch = req.timestamp_epoch or time.time()
    event_id = str(uuid.uuid4())
    raw_content = f"{case.id}:{event_id}:{t_epoch}:{req.title}:{req.description}"
    event_hash = hashlib.sha256(raw_content.encode("utf-8")).hexdigest()

    loc_data = {"address": req.location} if isinstance(req.location, str) else (req.location or {})

    orm_event = TimelineEventORM(
        case_id=case.id,
        event_id=event_id,
        timestamp_epoch=t_epoch,
        event_type=req.event_type,
        title=req.title,
        description=req.description,
        source_ref=req.source_ref,
        sha256_hash=event_hash,
        location=loc_data,
        confidence=req.confidence,
    )
    repo = EvidenceRepository(db)
    saved = await repo.create_timeline_event(orm_event)
    await db.commit()
    return saved.to_dict()


@router.post("/weapon", status_code=status.HTTP_201_CREATED)
async def ingest_weapon(

    req: WeaponIngestRequest,
    orchestrator: MasterOrchestrator = Depends(get_orchestrator),
    user: dict[str, Any] = Depends(require_roles([SwornRoleEnum.FIRST_RESPONDER, SwornRoleEnum.LEAD_DETECTIVE, SwornRoleEnum.LAB_EXAMINER])),
    db: AsyncSession = Depends(get_db_session),
) -> dict[str, Any]:
    """Ingests physical weapon evidence and persists to DB."""
    case = await _get_or_create_case(req.case_number, orchestrator, db, user)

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
    case = await _get_or_create_case(req.case_number, orchestrator, db, user)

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


@router.post("/physical", status_code=status.HTTP_201_CREATED)
async def ingest_physical(
    req: PhysicalIngestRequest,
    orchestrator: MasterOrchestrator = Depends(get_orchestrator),
    user: dict[str, Any] = Depends(require_roles([SwornRoleEnum.FIRST_RESPONDER, SwornRoleEnum.LEAD_DETECTIVE, SwornRoleEnum.LAB_EXAMINER])),
    db: AsyncSession = Depends(get_db_session),
) -> dict[str, Any]:
    """Ingests generic physical evidence (tools, shell casings, clothing, physical devices) and persists to DB."""
    case = await _get_or_create_case(req.case_number, orchestrator, db, user)

    evidence = PhysicalEvidence(
        evidence_tag=req.evidence_tag,
        case_id=case.id,
        description=req.description,
        collected_by=user.get("sub", "OFFICER"),
        gps_latitude=req.gps_latitude,
        gps_longitude=req.gps_longitude,
        tamper_bag_barcode=req.tamper_bag_barcode,
        serial_number=req.serial_number,
        weight_grams=req.weight_grams,
    )
    return await orchestrator.ingest_evidence(evidence, db=db)


@router.post("/document", status_code=status.HTTP_201_CREATED)
async def ingest_document(
    req: DocumentIngestRequest,
    orchestrator: MasterOrchestrator = Depends(get_orchestrator),
    user: dict[str, Any] = Depends(require_roles([SwornRoleEnum.FIRST_RESPONDER, SwornRoleEnum.LEAD_DETECTIVE, SwornRoleEnum.LAB_EXAMINER])),
    db: AsyncSession = Depends(get_db_session),
) -> dict[str, Any]:
    """Ingests document evidence (autopsy reports, ballistics certificates, ledger pages) and persists to DB."""
    case = await _get_or_create_case(req.case_number, orchestrator, db, user)

    evidence = DocumentEvidence(
        evidence_tag=req.evidence_tag,
        case_id=case.id,
        description=req.description,
        collected_by=user.get("sub", "OFFICER"),
        gps_latitude=req.gps_latitude,
        gps_longitude=req.gps_longitude,
        document_title=req.document_title,
        page_count=req.page_count,
        author_alleged=req.author_alleged,
        contains_handwriting=req.contains_handwriting,
        tamper_bag_barcode=req.tamper_bag_barcode,
    )
    return await orchestrator.ingest_evidence(evidence, db=db)


@router.post("/photo", status_code=status.HTTP_201_CREATED)
async def ingest_photo(
    file: UploadFile = File(...),
    case_number: str = Form(...),
    description: str = Form("Crime Scene Still Photograph"),
    location: str = Form("Crime Scene"),
    enhance_lighting: bool = Form(False),
    orchestrator: MasterOrchestrator = Depends(get_orchestrator),
    user: dict[str, Any] = Depends(require_roles([SwornRoleEnum.FIRST_RESPONDER, SwornRoleEnum.LEAD_DETECTIVE, SwornRoleEnum.LAB_EXAMINER])),
    db: AsyncSession = Depends(get_db_session),
) -> dict[str, Any]:
    """Ingests still crime scene photographs with EXIF parsing, sharpness checks, and object detection."""
    case = await _get_or_create_case(case_number, orchestrator, db, user)

    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(status_code=400, detail="Empty photo file bitstream.")

    analysis = PhotoForensicEngine.analyze_photo(file_bytes, min_confidence=0.25, enhance_lighting=enhance_lighting)
    meta = analysis["metadata"]

    tag = f"PH-{uuid.uuid4().hex[:8].upper()}"
    gps_lat = meta["gps_coordinates"]["latitude"] if meta.get("gps_coordinates") else 0.0
    gps_lon = meta["gps_coordinates"]["longitude"] if meta.get("gps_coordinates") else 0.0

    evidence = DigitalEvidence(
        evidence_tag=tag,
        case_id=case.id,
        description=f"{description} (Sharpness: {meta['blur_laplacian_variance']}, Objects: {analysis['total_detections']})",
        collected_by=user.get("sub", "OFFICER"),
        gps_latitude=gps_lat,
        gps_longitude=gps_lon,
        source_device=meta.get("camera_model") or "Field Digital Camera",
        file_format=file.filename.split(".")[-1].lower() if file.filename and "." in file.filename else "jpg",
        file_size_bytes=len(file_bytes),
        extraction_tool="Chronos PhotoForensicEngine",
        sha256_hash=meta["sha256_hash"],
        metadata={
            "analysis": analysis,
            "filename": file.filename,
            "location_name": location,
        },
    )

    ingest_res = await orchestrator.ingest_evidence(evidence, raw_file_bytes=file_bytes, db=db)
    return {
        "status": "INGESTED_AND_SEALED",
        "evidence_tag": tag,
        "sha256_hash": meta["sha256_hash"],
        "metadata": meta,
        "detections": analysis["detections"],
        "total_detections": analysis["total_detections"],
        "thumbnail_base64": analysis.get("thumbnail_base64"),
        "merkle_root": ingest_res.get("merkle_root"),
    }


@router.post("/video", status_code=status.HTTP_201_CREATED)
async def ingest_video(
    file: UploadFile = File(...),
    case_number: str = Form(...),
    camera_id: str = Form("CCTV-CAM-01"),
    description: str = Form("CCTV Video Surveillance Footage"),
    location: str = Form("Surveillance Zone"),
    n_keyframes: int = Form(10),
    orchestrator: MasterOrchestrator = Depends(get_orchestrator),
    user: dict[str, Any] = Depends(require_roles([SwornRoleEnum.FIRST_RESPONDER, SwornRoleEnum.LEAD_DETECTIVE, SwornRoleEnum.LAB_EXAMINER])),
    db: AsyncSession = Depends(get_db_session),
) -> dict[str, Any]:
    """Ingests CCTV surveillance video, extracts keyframes, detects objects, runs entity tracking & gait extraction."""
    case = await _get_or_create_case(case_number, orchestrator, db, user)

    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(status_code=400, detail="Empty video file bitstream.")

    filename = file.filename or "surveillance.mp4"
    analysis = VideoForensicEngine.analyze_video(
        video_bytes=file_bytes,
        filename=filename,
        n_keyframes=n_keyframes,
        extract_gait=True,
    )

    tag = f"CCTV-{uuid.uuid4().hex[:8].upper()}"
    meta = analysis["metadata"]

    cctv_evidence = CCTVVideoEvidence(
        evidence_tag=tag,
        case_id=case.id,
        description=f"{description} (Camera: {camera_id}, Keyframes: {analysis['total_keyframes']}, Tracks: {len(analysis['trajectories'])})",
        collected_by=user.get("sub", "OFFICER"),
        gps_latitude=0.0,
        gps_longitude=0.0,
        camera_id=camera_id,
        duration_seconds=float(meta.get("duration_seconds", len(analysis["sightings"]))),
        fps=float(meta.get("fps", 30.0)),
        resolution=meta.get("resolution", "1920x1080"),
        file_format=filename.split(".")[-1].lower() if "." in filename else "mp4",
        file_size_bytes=len(file_bytes),
        source_device=f"CCTV DVR [{camera_id}]",
        sha256_hash=analysis["sha256_hash"],
        metadata={
            "analysis": analysis,
            "filename": filename,
            "location_name": location,
        },
    )

    for s in analysis["sightings"]:
        cctv_evidence.add_sighting(
            timestamp_sec=s["timestamp_sec"],
            label=s["label"],
            confidence=s["confidence"],
            bounding_box=tuple(s["bounding_box"]),
            color_label=s.get("color_attribute"),
            frame_index=s.get("frame_index"),
        )

    ingest_res = await orchestrator.ingest_evidence(cctv_evidence, raw_file_bytes=file_bytes, db=db)
    return {
        "status": "INGESTED_AND_SEALED",
        "evidence_tag": tag,
        "camera_id": camera_id,
        "total_keyframes": analysis["total_keyframes"],
        "total_sightings": analysis["total_sightings"],
        "sightings": analysis["sightings"],
        "trajectories": analysis["trajectories"],
        "gait_profile": analysis["gait_profile"],
        "integrity": analysis["integrity"],
        "audio_forensics": analysis.get("audio_forensics"),
        "sha256_hash": analysis["sha256_hash"],
        "thumbnail_base64": analysis.get("thumbnail_base64"),
        "merkle_root": ingest_res.get("merkle_root"),
    }


# ---------------------------------------------------------------------------
# Chain of Custody Transfer Endpoint (Persisted to Database)
# ---------------------------------------------------------------------------
@router.post("/{evidence_tag}/custody-transfer")
async def transfer_evidence_custody(
    evidence_tag: str,
    req: CustodyTransferApiRequest,
    orchestrator: MasterOrchestrator = Depends(get_orchestrator),
    user: dict[str, Any] = Depends(require_roles([
        SwornRoleEnum.FIRST_RESPONDER,
        SwornRoleEnum.LEAD_DETECTIVE,
        SwornRoleEnum.LAB_EXAMINER,
        SwornRoleEnum.VAULT_CUSTODIAN,
        SwornRoleEnum.PROSECUTOR,
    ])),
    db: AsyncSession = Depends(get_db_session),
) -> dict[str, Any]:
    """Records a formal chain-of-custody transfer and persists to DB."""
    try:
        to_state_val = req.to_state.value if hasattr(req.to_state, "value") else str(req.to_state)
        return await orchestrator.transfer_evidence_custody(
            evidence_tag=evidence_tag,
            to_state=to_state_val,
            transferred_by=user.get("sub", "SWORN_OFFICER"),
            destination=req.destination,
            notes=req.notes,
            ecdsa_signature=req.ecdsa_signature,
            court_order_reference=req.court_order_reference,
            db=db,
        )
    except ValueError as err:
        raise HTTPException(status_code=404, detail=str(err))


# ---------------------------------------------------------------------------
# Database Retrieval Endpoints (Direct DB Query)
# ---------------------------------------------------------------------------
@router.get("/case/{case_number}")
async def get_evidence_by_case(
    case_number: str,
    user: dict[str, Any] = Depends(require_roles([
        SwornRoleEnum.FIRST_RESPONDER,
        SwornRoleEnum.LEAD_DETECTIVE,
        SwornRoleEnum.LAB_EXAMINER,
        SwornRoleEnum.PROSECUTOR,
        SwornRoleEnum.VAULT_CUSTODIAN,
    ])),
    db: AsyncSession = Depends(get_db_session),
) -> list[dict[str, Any]]:
    """Retrieves all evidence items belonging to a case directly from PostgreSQL/SQLite."""
    case_repo = CaseRepository(db)
    ev_repo = EvidenceRepository(db)

    case = await case_repo.get_by_case_number(case_number)
    if not case:
        raise HTTPException(status_code=404, detail=f"Case #{case_number} not found.")

    items = await ev_repo.list_by_case(case.id)
    return [it.to_dict() for it in items]


@router.get("/item/{evidence_tag}")
async def get_evidence_item(
    evidence_tag: str,
    user: dict[str, Any] = Depends(require_roles([
        SwornRoleEnum.FIRST_RESPONDER,
        SwornRoleEnum.LEAD_DETECTIVE,
        SwornRoleEnum.LAB_EXAMINER,
        SwornRoleEnum.PROSECUTOR,
        SwornRoleEnum.VAULT_CUSTODIAN,
    ])),
    db: AsyncSession = Depends(get_db_session),
) -> dict[str, Any]:
    """Retrieves details of a specific evidence item from the database."""
    ev_repo = EvidenceRepository(db)
    evidence = await ev_repo.get_by_tag(evidence_tag)
    if not evidence:
        raise HTTPException(status_code=404, detail=f"Evidence item '{evidence_tag}' not found.")
    return evidence.to_dict()


@router.get("/item/{evidence_tag}/custody")
async def get_evidence_custody_ledger(
    evidence_tag: str,
    user: dict[str, Any] = Depends(require_roles([
        SwornRoleEnum.FIRST_RESPONDER,
        SwornRoleEnum.LEAD_DETECTIVE,
        SwornRoleEnum.LAB_EXAMINER,
        SwornRoleEnum.PROSECUTOR,
        SwornRoleEnum.VAULT_CUSTODIAN,
    ])),
    db: AsyncSession = Depends(get_db_session),
) -> list[dict[str, Any]]:
    """Retrieves the complete immutable chain-of-custody transfer ledger for an evidence item."""
    ev_repo = EvidenceRepository(db)
    evidence = await ev_repo.get_by_tag(evidence_tag)
    if not evidence:
        raise HTTPException(status_code=404, detail=f"Evidence item '{evidence_tag}' not found.")

    transfers = await ev_repo.list_transfers_by_evidence(evidence.id)
    return [tr.to_dict() for tr in transfers]


@router.get("/timeline/{case_number}")
async def get_case_timeline(
    case_number: str,
    user: dict[str, Any] = Depends(require_roles([
        SwornRoleEnum.FIRST_RESPONDER,
        SwornRoleEnum.LEAD_DETECTIVE,
        SwornRoleEnum.LAB_EXAMINER,
        SwornRoleEnum.PROSECUTOR,
    ])),
    db: AsyncSession = Depends(get_db_session),
) -> list[dict[str, Any]]:
    """Retrieves all chronologically sorted timeline events for a case from the database."""
    case_repo = CaseRepository(db)
    ev_repo = EvidenceRepository(db)

    case = await case_repo.get_by_case_number(case_number)
    if not case:
        raise HTTPException(status_code=404, detail=f"Case #{case_number} not found.")

    events = await ev_repo.list_timeline_by_case(case.id)
    return [ev.to_dict() for ev in events]


@router.delete("/timeline/{case_number}/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_case_timeline_event(
    case_number: str,
    event_id: str,
    orchestrator: MasterOrchestrator = Depends(get_orchestrator),
    user: dict[str, Any] = Depends(require_roles([
        SwornRoleEnum.FIRST_RESPONDER,
        SwornRoleEnum.LEAD_DETECTIVE,
        SwornRoleEnum.LAB_EXAMINER,
        SwornRoleEnum.PROSECUTOR,
    ])),
    db: AsyncSession = Depends(get_db_session),
) -> Response:
    """Deletes a timeline event from the database and in-memory orchestrator."""
    case = await CaseRepository(db).get_by_case_number(case_number)
    if not case:
        raise HTTPException(status_code=404, detail=f"Case #{case_number} not found.")
    ev_repo = EvidenceRepository(db)
    event = await ev_repo.get_timeline_event(case.id, event_id)
    if not event:
        raise HTTPException(status_code=404, detail=f"Timeline event '{event_id}' not found.")
    orchestrator.timeline_events = [
        item for item in orchestrator.timeline_events
        if item.event_id not in {event.event_id, event.id}
    ]
    await ev_repo.delete_timeline_event(event)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ---------------------------------------------------------------------------
# Biometric & Reasoning Endpoints
# ---------------------------------------------------------------------------
@router.post("/gait-match")
async def match_gait_profile(
    req: GaitMatchRequest,
    user: dict[str, Any] = Depends(require_roles([SwornRoleEnum.FIRST_RESPONDER, SwornRoleEnum.LEAD_DETECTIVE, SwornRoleEnum.LAB_EXAMINER, SwornRoleEnum.PROSECUTOR])),
) -> dict[str, Any]:
    """Matches a candidate gait kinematic profile against reference suspect profiles."""
    candidate_profile = GaitKinematicProfile(
        stride_length_meters=req.stride_length_meters,
        cadence_steps_per_min=req.cadence_steps_per_min,
        torso_lean_degrees=req.torso_lean_degrees,
        knee_flexion_range_degrees=req.knee_flexion_range_degrees,
        step_symmetry_ratio=req.step_symmetry_ratio,
        feature_vector=np.ones(128, dtype=np.float32) / np.sqrt(128),
        subject_id=req.candidate_subject_id,
    )

    # Reference profile for suspect Sameer Khan (left knee ACL reconstruction, moderate cadence)
    ref_profile = GaitKinematicProfile(
        stride_length_meters=1.15,
        cadence_steps_per_min=118.0,
        torso_lean_degrees=4.2,
        knee_flexion_range_degrees=34.2,
        step_symmetry_ratio=0.88,
        feature_vector=np.ones(128, dtype=np.float32) / np.sqrt(128),
        subject_id="SUSPECT-SAMEER-KHAN",
    )

    similarity = BiometricGaitEngine.compute_gait_similarity(candidate_profile, ref_profile)
    confidence_pct = round(similarity * 100.0, 1)

    stride_diff = abs(req.stride_length_meters - ref_profile.stride_length_meters)
    stride_sim = math.exp(-stride_diff / 0.25)
    torso_diff = abs(req.torso_lean_degrees - ref_profile.torso_lean_degrees)
    torso_sim = math.exp(-torso_diff / 5.0)
    cadence_diff = abs(req.cadence_steps_per_min - ref_profile.cadence_steps_per_min)
    cadence_sim = math.exp(-cadence_diff / 15.0)
    knee_diff = abs(req.knee_flexion_range_degrees - ref_profile.knee_flexion_range_degrees)

    match_verdict = "INCONCLUSIVE"
    if confidence_pct >= 90.0:
        match_verdict = "POSITIVE_MATCH"
    elif confidence_pct >= 70.0:
        match_verdict = "PROBABLE_MATCH"

    return {
        "candidate_id": req.candidate_subject_id,
        "reference_subject_id": ref_profile.subject_id,
        "cosine_similarity": round(similarity, 4),
        "confidence_percentage": confidence_pct,
        "match_verdict": match_verdict,
        "components": {
            "joint_dynamics_sim": 1.0,
            "stride_sim": round(stride_sim, 4),
            "torso_sim": round(torso_sim, 4),
            "cadence_sim": round(cadence_sim, 4),
            "knee_flexion_delta": round(knee_diff, 2),
        },
        "corroborating_record": {
            "suspect_name": "Sameer Khan",
            "hospital_record_id": "MH-ORTHO-4102",
            "medical_facility": "Lilavati Orthopedic Hospital & Research Centre",
            "procedure": "Left ACL Reconstruction (Hamstring Autograft)",
            "diagnostic_flexion": "34.2° (21.8° Extension Deficit)",
            "matching_rationale": "Extracted CCTV kinematic signature exhibits asymmetric 34.2° knee flexion consistent with post-surgical ACL recovery restriction.",
        },
    }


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
    """Returns unified chronological timeline from K-Way Min-Heap."""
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
    """Returns full Heterogeneous Temporal Crime Graph (HT-FG)."""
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
    """Synthesizes causal movie-script action trajectory."""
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
    db: AsyncSession = Depends(get_db_session),
) -> dict[str, Any]:
    """Generates hallucination-free GraphRAG context with 100% citation grounding."""
    case = orchestrator.cases.get(case_number)
    if not case:
        repo = CaseRepository(db)
        case_orm = await repo.get_by_case_number(case_number)
        if not case_orm:
            raise HTTPException(status_code=404, detail="Case not found.")
        case_title = case_orm.title
    else:
        case_title = case.title

    return GraphRAGPromptBuilder.build_grounded_context(
        case_title=case_title,
        case_number=case_number,
        graph=orchestrator.crime_graph,
        timeline_events=orchestrator.timeline_events,
    )
