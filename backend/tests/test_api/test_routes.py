"""
Integration Tests for FastAPI REST Endpoints & Authentication.
Validates Token Login, Case Creation, Evidence Ingestion, Graph Retrieval, and Dossier Generation.
"""
import pytest
from httpx import AsyncClient, ASGITransport
from backend.app.main import app
from backend.app.domain.case import SwornRoleEnum
from backend.app.db import create_all_tables, engine, Base


@pytest.fixture(autouse=True)
async def setup_db() -> None:
    """Creates all ORM tables in the shared SQLite test DB before each API test."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)


@pytest.mark.asyncio
async def test_health_endpoint() -> None:
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.get("/health")
        assert response.status_code == 200
        assert response.json()["status"] == "healthy"


@pytest.mark.asyncio
async def test_auth_and_case_lifecycle_api() -> None:
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        # 1. Login as Detective
        login_res = await client.post(
            "/api/v1/auth/token",
            json={
                "officer_id": "det_vance",
                "badge_number": "BADGE-402",
                "role": "LEAD_DETECTIVE",
                "passcode": "chronos2026",
            },
        )
        assert login_res.status_code == 200
        token_data = login_res.json()
        token = token_data["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # 2. Create Case
        case_res = await client.post(
            "/api/v1/cases/",
            headers=headers,
            json={
                "case_number": "CR-API-001",
                "title": "API Test Investigation",
                "incident_type": "ARMED_ROBBERY",
                "description": "Integration test robbery",
                "lead_investigator_id": "det_vance",
            },
        )
        assert case_res.status_code == 201
        assert case_res.json()["case_number"] == "CR-API-001"

        # 3. List Cases
        list_res = await client.get("/api/v1/cases/", headers=headers)
        assert list_res.status_code == 200
        case_numbers = [c["case_number"] for c in list_res.json()]
        assert "CR-API-001" in case_numbers

        # 4. Ingest Weapon Evidence
        weapon_res = await client.post(
            "/api/v1/evidence/weapon",
            headers=headers,
            json={
                "case_number": "CR-API-001",
                "evidence_tag": "EV-WEAPON-99",
                "description": "Beretta 92FS 9mm",
                "weapon_type": "HANDGUN",
                "caliber": "9mm",
                "serial_number": "BERETTA9911",
                "tamper_bag_barcode": "TBAG-BER-01",
            },
        )
        assert weapon_res.status_code == 201
        assert weapon_res.json()["evidence_tag"] == "EV-WEAPON-99"

        # 5. Ingest DNA Evidence
        dna_res = await client.post(
            "/api/v1/evidence/dna",
            headers=headers,
            json={
                "case_number": "CR-API-001",
                "evidence_tag": "EV-DNA-99",
                "description": "Blood droplet on doorframe",
                "sample_type": "BLOOD",
                "donor_classification": "SUSPECT",
                "cold_chain_temp_celsius": -25.0,
                "tamper_bag_barcode": "TBAG-DNA-01",
            },
        )
        assert dna_res.status_code == 201

        # 6. Retrieve Timeline
        timeline_res = await client.get("/api/v1/evidence/timeline", headers=headers)
        assert timeline_res.status_code == 200
        assert len(timeline_res.json()) >= 2

        # 7. Retrieve Crime Graph
        graph_res = await client.get("/api/v1/evidence/graph", headers=headers)
        assert graph_res.status_code == 200
        assert len(graph_res.json()["nodes"]) >= 3

        # 8. Retrieve GraphRAG Grounded Prompt Context
        rag_res = await client.get("/api/v1/evidence/graphrag-context/CR-API-001", headers=headers)
        assert rag_res.status_code == 200
        assert "CR-API-001" in rag_res.json()["grounded_context_prompt"]

        # 9. Generate Court Dossier PDF
        dossier_res = await client.post(
            "/api/v1/reports/generate-dossier",
            headers=headers,
            json={
                "case_number": "CR-API-001",
                "attestation_signature": "TEST_ECDSA_ATTESTATION_SIG",
            },
        )
        assert dossier_res.status_code == 200
        assert dossier_res.json()["status"] == "success"
