"""
Integration tests for SQLAlchemy async persistence layer.
Uses in-memory SQLite via aiosqlite — no PostgreSQL server required for CI/CD.
"""
import pytest
import uuid
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from backend.app.db.base import Base
from backend.app.db.models import CaseORM, EvidenceORM, TimelineEventORM
from backend.app.db.repositories import CaseRepository, EvidenceRepository
from backend.app.db.models import CustodyTransferORM
from datetime import datetime, timezone


# ---------------------------------------------------------------------------
# Shared in-memory SQLite fixture
# ---------------------------------------------------------------------------
@pytest.fixture()
async def db_session() -> AsyncSession:
    engine = create_async_engine(
        "sqlite+aiosqlite:///:memory:",
        connect_args={"check_same_thread": False},
    )
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    factory = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    async with factory() as session:
        yield session
        await session.rollback()

    await engine.dispose()


# ---------------------------------------------------------------------------
# Case Repository Tests
# ---------------------------------------------------------------------------
@pytest.mark.asyncio
async def test_case_repository_create_and_retrieve(db_session: AsyncSession) -> None:
    repo = CaseRepository(db_session)
    case = CaseORM(
        id=str(uuid.uuid4()),
        case_number="CR-DB-001",
        title="DB Persistence Test Case",
        incident_type="ARMED_ROBBERY",
        lead_investigator_id="DET_001",
        status="OPEN",
    )
    created = await repo.create(case)
    assert created.case_number == "CR-DB-001"

    fetched = await repo.get_by_case_number("CR-DB-001")
    assert fetched is not None
    assert fetched.title == "DB Persistence Test Case"


@pytest.mark.asyncio
async def test_case_repository_list_all(db_session: AsyncSession) -> None:
    repo = CaseRepository(db_session)
    for i in range(3):
        await repo.create(CaseORM(
            id=str(uuid.uuid4()),
            case_number=f"CR-LIST-{i:03d}",
            title=f"Case {i}",
            incident_type="HOMICIDE",
            lead_investigator_id="DET_001",
            status="OPEN",
        ))
    cases = await repo.list_all()
    assert len(cases) == 3


@pytest.mark.asyncio
async def test_case_repository_exists(db_session: AsyncSession) -> None:
    repo = CaseRepository(db_session)
    assert await repo.exists("CR-NOT-EXIST") is False
    await repo.create(CaseORM(
        id=str(uuid.uuid4()),
        case_number="CR-EXIST-001",
        title="Existing Case",
        incident_type="BURGLARY",
        lead_investigator_id="DET_002",
        status="OPEN",
    ))
    assert await repo.exists("CR-EXIST-001") is True


@pytest.mark.asyncio
async def test_case_repository_seal_for_court(db_session: AsyncSession) -> None:
    repo = CaseRepository(db_session)
    await repo.create(CaseORM(
        id=str(uuid.uuid4()),
        case_number="CR-SEAL-001",
        title="Case to be Sealed",
        incident_type="HOMICIDE",
        lead_investigator_id="PROSECUTOR_001",
        status="OPEN",
    ))
    sealed = await repo.seal_for_court(
        case_number="CR-SEAL-001",
        attestation_signature="ECDSA_TEST_SIG_ABC123",
        merkle_root="c3ab8ff13720e8ad9047dd39466b3c8974e592c2fa383d4a3960714caef0c4f2",
    )
    assert sealed is not None
    assert sealed.is_court_sealed is True
    assert sealed.status == "COURT_SEALED"
    assert sealed.merkle_root_hash is not None


# ---------------------------------------------------------------------------
# Evidence Repository Tests
# ---------------------------------------------------------------------------
@pytest.mark.asyncio
async def test_evidence_repository_create_and_retrieve(db_session: AsyncSession) -> None:
    case_repo = CaseRepository(db_session)
    case_id = str(uuid.uuid4())
    await case_repo.create(CaseORM(
        id=case_id,
        case_number="CR-EV-001",
        title="Evidence Test Case",
        incident_type="HOMICIDE",
        lead_investigator_id="DET_003",
        status="OPEN",
    ))

    ev_repo = EvidenceRepository(db_session)
    ev = EvidenceORM(
        id=str(uuid.uuid4()),
        evidence_tag="EV-GUN-DB-01",
        case_id=case_id,
        evidence_type="WEAPON",
        description="Glock 19 9mm",
        collected_by="OFFICER_101",
        sha256_hash="e3b0c44298fc1c149afbf4c8996fb924",
        custody_state="SCENE_COLLECTED",
    )
    created_ev = await ev_repo.create(ev)
    assert created_ev.evidence_tag == "EV-GUN-DB-01"

    fetched_ev = await ev_repo.get_by_tag("EV-GUN-DB-01")
    assert fetched_ev is not None
    assert fetched_ev.evidence_type == "WEAPON"


@pytest.mark.asyncio
async def test_timeline_event_persistence(db_session: AsyncSession) -> None:
    case_repo = CaseRepository(db_session)
    case_id = str(uuid.uuid4())
    await case_repo.create(CaseORM(
        id=case_id,
        case_number="CR-TL-001",
        title="Timeline Event Test",
        incident_type="ARMED_ROBBERY",
        lead_investigator_id="DET_004",
        status="OPEN",
    ))

    ev_repo = EvidenceRepository(db_session)
    for i, t in enumerate([100.0, 200.0, 150.0]):
        event = TimelineEventORM(
            case_id=case_id,
            event_id=f"EV-TL-{i}",
            timestamp_epoch=t,
            event_type="CCTV_SIGHTING",
            title=f"Event {i}",
            description=f"Description {i}",
            source_ref=f"CAM_{i}",
        )
        await ev_repo.create_timeline_event(event)

    events = await ev_repo.list_timeline_by_case(case_id)
    # Must return in chronological order
    assert len(events) == 3
    assert events[0].timestamp_epoch == 100.0
    assert events[1].timestamp_epoch == 150.0
    assert events[2].timestamp_epoch == 200.0
