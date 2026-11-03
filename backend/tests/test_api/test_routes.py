"""
Integration Tests for FastAPI REST Endpoints & Authentication.
Validates Token Login, Case Creation, Evidence Ingestion, Graph Retrieval, and Dossier Generation.
"""
import uuid
from typing import AsyncGenerator
import pytest
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from backend.app.api.deps import get_db_session, get_orchestrator
from backend.app.main import app
from backend.app.db.base import Base
from backend.app.db.models import OfficerORM
from backend.app.db.repositories.evidence_repository import EvidenceRepository
from backend.app.domain.case import SwornRoleEnum
from backend.app.security.auth import AuthManager
from backend.app.db.repositories.authentication_repository import AuthenticationAuditRepository
from backend.app.security.officers import sync_officer_accounts
from backend.app.security.passwords import verify_passcode
from backend.app.orchestration.orchestrator import MasterOrchestrator

_test_session_factory: async_sessionmaker[AsyncSession] | None = None
_test_orchestrator: MasterOrchestrator | None = None


@pytest.fixture(autouse=True)
async def setup_db() -> AsyncGenerator[None, None]:
    """Use an isolated in-memory database so API tests never touch configured data."""
    global _test_session_factory, _test_orchestrator
    test_engine = create_async_engine("sqlite+aiosqlite:///:memory:")
    async with test_engine.begin() as connection:
        await connection.run_sync(Base.metadata.create_all)
    _test_session_factory = async_sessionmaker(test_engine, class_=AsyncSession, expire_on_commit=False)
    _test_orchestrator = MasterOrchestrator()
    prior_overrides = app.dependency_overrides.copy()

    async def override_db_session() -> AsyncGenerator[AsyncSession, None]:
        assert _test_session_factory is not None
        async with _test_session_factory() as session:
            try:
                yield session
                await session.commit()
            except Exception:
                await session.rollback()
                raise

    def override_orchestrator() -> MasterOrchestrator:
        assert _test_orchestrator is not None
        return _test_orchestrator

    app.dependency_overrides[get_db_session] = override_db_session
    app.dependency_overrides[get_orchestrator] = override_orchestrator
    async with _test_session_factory() as session:
        await sync_officer_accounts(session)
    yield
    app.dependency_overrides.clear()
    app.dependency_overrides.update(prior_overrides)
    _test_session_factory = None
    _test_orchestrator = None
    await test_engine.dispose()


@pytest.mark.asyncio
async def test_health_endpoint() -> None:
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.get("/health")
        assert response.status_code == 200
        assert response.json()["status"] == "healthy"


@pytest.mark.asyncio
async def test_api_rejects_missing_and_invalid_credentials() -> None:
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        gait_payload = {
            "stride_length_meters": 1.1,
            "cadence_steps_per_min": 110,
            "torso_lean_degrees": 4.0,
            "knee_flexion_range_degrees": 34.0,
        }
        missing_token = await client.post("/api/v1/evidence/gait-match", json=gait_payload)
        assert missing_token.status_code == 401

        invalid_login = await client.post(
            "/api/v1/auth/token",
            json={
                "officer_id": "OFF-0000",
                "badge_number": "0000",
                "role": "LEAD_DETECTIVE",
                "passcode": "chronos2026",
            },
        )
        assert invalid_login.status_code == 401


@pytest.mark.asyncio
async def test_api_enforces_token_role() -> None:
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        role_escalation = await client.post(
            "/api/v1/auth/token",
            json={
                "officer_id": "OFF-8821",
                "badge_number": "7749",
                "role": "VAULT_CUSTODIAN",
                "passcode": "chronos2026",
            },
        )
        assert role_escalation.status_code == 403

        gait_payload = {
            "stride_length_meters": 1.1,
            "cadence_steps_per_min": 110,
            "torso_lean_degrees": 4.0,
            "knee_flexion_range_degrees": 34.0,
        }
        vault_token = AuthManager.create_access_token(
            subject="OFF-8821",
            role=SwornRoleEnum.VAULT_CUSTODIAN,
            badge_number="7749",
        )
        headers = {"Authorization": f"Bearer {vault_token}"}

        response = await client.post("/api/v1/evidence/gait-match", json=gait_payload, headers=headers)
        assert response.status_code == 403


@pytest.mark.asyncio
async def test_login_logout_and_failed_attempts_are_audited() -> None:
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        login_res = await client.post(
            "/api/v1/auth/token",
            json={
                "officer_id": "OFF-8821",
                "badge_number": "7749",
                "role": "LEAD_DETECTIVE",
                "passcode": "chronos2026",
            },
        )
        assert login_res.status_code == 200
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        session_id = AuthManager.decode_token(token)["jti"]

        failed_login = await client.post(
            "/api/v1/auth/token",
            json={
                "officer_id": "OFF-8821",
                "badge_number": "7749",
                "role": "LEAD_DETECTIVE",
                "passcode": "incorrect-passcode",
            },
        )
        assert failed_login.status_code == 401

        audit_res = await client.get("/api/v1/auth/audit?limit=20", headers=headers)
        assert audit_res.status_code == 200
        audit_types = [event["event_type"] for event in audit_res.json()]
        assert "LOGIN_SUCCESS" in audit_types
        assert "LOGIN_FAILURE" in audit_types
        assert all("occurred_at" in event and event["occurred_at"].endswith("+00:00") for event in audit_res.json())

        logout_res = await client.post("/api/v1/auth/logout", headers=headers)
        assert logout_res.status_code == 204

        revoked_request = await client.post(
            "/api/v1/evidence/gait-match",
            json={
                "stride_length_meters": 1.1,
                "cadence_steps_per_min": 110,
                "torso_lean_degrees": 4.0,
                "knee_flexion_range_degrees": 34.0,
            },
            headers=headers,
        )
        assert revoked_request.status_code == 401

    assert _test_session_factory is not None
    async with _test_session_factory() as session:
        officer = await session.get(OfficerORM, "OFF-8821")
        assert officer is not None
        assert officer.passcode_hash != "chronos2026"
        assert verify_passcode("chronos2026", officer.passcode_hash)
        events = await AuthenticationAuditRepository(session).list_recent(limit=20)
        event_types = [event.event_type for event in events]
        assert "LOGIN_SUCCESS" in event_types
        assert "LOGIN_FAILURE" in event_types
        assert "LOGOUT" in event_types
        successful_login = next(event for event in events if event.session_id == session_id and event.event_type == "LOGIN_SUCCESS")
        assert successful_login.occurred_at.tzinfo is not None
        assert successful_login.to_dict()["occurred_at"].endswith("+00:00")


@pytest.mark.asyncio
async def test_auth_and_case_lifecycle_api() -> None:
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        # 1. Login as Detective
        login_res = await client.post(
            "/api/v1/auth/token",
            json={
                "officer_id": "OFF-8821",
                "badge_number": "7749",
                "role": "LEAD_DETECTIVE",
                "passcode": "chronos2026",
            },
        )
        assert login_res.status_code == 200
        token_data = login_res.json()
        token = token_data["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        test_case_num = f"CR-API-{uuid.uuid4().hex[:6].upper()}"
        weapon_tag = f"EV-WEAPON-{uuid.uuid4().hex[:4].upper()}"
        dna_tag = f"EV-DNA-{uuid.uuid4().hex[:4].upper()}"

        # 2. Create Case
        case_res = await client.post(
            "/api/v1/cases/",
            headers=headers,
            json={
                "case_number": test_case_num,
                "title": "API Test Investigation",
                "incident_type": "ARMED_ROBBERY",
                "description": "Integration test robbery",
                "lead_investigator_id": "det_vance",
            },
        )
        # 201 Created or 409 if already exists
        assert case_res.status_code in [201, 409]

        # 3. List Cases
        list_res = await client.get("/api/v1/cases/", headers=headers)
        assert list_res.status_code == 200
        case_numbers = [c["case_number"] for c in list_res.json()]
        assert test_case_num in case_numbers

        # 4. Ingest Weapon Evidence
        weapon_res = await client.post(
            "/api/v1/evidence/weapon",
            headers=headers,
            json={
                "case_number": test_case_num,
                "evidence_tag": weapon_tag,
                "description": "Beretta 92FS 9mm",
                "weapon_type": "HANDGUN",
                "caliber": "9mm",
                "serial_number": f"BERETTA-{uuid.uuid4().hex[:4].upper()}",
                "tamper_bag_barcode": "TBAG-BER-01",
            },
        )
        assert weapon_res.status_code == 201
        assert weapon_res.json()["evidence_tag"] == weapon_tag
        assert _test_session_factory is not None
        async with _test_session_factory() as session:
            persisted_weapon = await EvidenceRepository(session).get_by_tag(weapon_tag)
            assert persisted_weapon is not None
            assert persisted_weapon.extra_metadata["weapon_type"] == "HANDGUN"
            assert persisted_weapon.extra_metadata["serial_number"].startswith("BERETTA-")

        # 5. Ingest DNA Evidence
        dna_res = await client.post(
            "/api/v1/evidence/dna",
            headers=headers,
            json={
                "case_number": test_case_num,
                "evidence_tag": dna_tag,
                "description": "Blood droplet on doorframe",
                "sample_type": "BLOOD",
                "donor_classification": "SUSPECT",
                "cold_chain_temp_celsius": -25.0,
                "tamper_bag_barcode": "TBAG-DNA-01",
            },
        )
        assert dna_res.status_code == 201

        # 6. Retrieve Case Evidence directly from Database
        case_ev_res = await client.get(f"/api/v1/evidence/case/{test_case_num}", headers=headers)
        assert case_ev_res.status_code == 200
        tags = [item["evidence_tag"] for item in case_ev_res.json()]
        assert weapon_tag in tags
        assert dna_tag in tags

        # 7. Record Custody Transfer in Database
        transfer_res = await client.post(
            f"/api/v1/evidence/{weapon_tag}/custody-transfer",
            headers=headers,
            json={
                "to_state": "STORED_IN_VAULT",
                "destination": "Central Evidence Locker Bay 4",
                "notes": "Secured in tamper-evident locker",
            },
        )
        assert transfer_res.status_code == 200
        assert transfer_res.json()["to_state"] == "STORED_IN_VAULT"

        # 8. Retrieve Custody Ledger from Database
        custody_res = await client.get(f"/api/v1/evidence/item/{weapon_tag}/custody", headers=headers)
        assert custody_res.status_code == 200
        assert len(custody_res.json()) >= 2  # initial intake + transfer

        # 9. Retrieve Timeline from Database
        timeline_res = await client.get(f"/api/v1/evidence/timeline/{test_case_num}", headers=headers)
        assert timeline_res.status_code == 200
        assert len(timeline_res.json()) >= 2

        # 10. Retrieve Crime Graph
        graph_res = await client.get("/api/v1/evidence/graph", headers=headers)
        assert graph_res.status_code == 200
        assert len(graph_res.json()["nodes"]) >= 3

        # 11. Retrieve GraphRAG Grounded Prompt Context
        rag_res = await client.get(f"/api/v1/evidence/graphrag-context/{test_case_num}", headers=headers)
        assert rag_res.status_code == 200
        assert test_case_num in rag_res.json()["grounded_context_prompt"]

        # 12. Generate Court Dossier PDF (grounded in DB)
        dossier_res = await client.post(
            "/api/v1/reports/generate-dossier",
            headers=headers,
            json={
                "case_number": test_case_num,
                "attestation_signature": "TEST_ECDSA_ATTESTATION_SIG",
            },
        )
        assert dossier_res.status_code == 200
        assert dossier_res.json()["status"] == "success"
