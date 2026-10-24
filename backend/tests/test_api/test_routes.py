"""
Integration Tests for FastAPI REST Endpoints & Authentication.
Validates Token Login, Case Creation, Evidence Ingestion, Graph Retrieval, and Dossier Generation.
"""
import uuid
from typing import AsyncGenerator
import pytest
from httpx import AsyncClient, ASGITransport
from backend.app.main import app
from backend.app.db import engine, Base


@pytest.fixture(autouse=True)
async def setup_db() -> AsyncGenerator[None, None]:
    """Creates all ORM tables before each API test and ensures engine clean up."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    await engine.dispose()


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
