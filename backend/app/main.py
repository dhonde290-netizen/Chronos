"""
Master FastAPI Application Entrypoint for Project CHRONOS.
Integrates CORS, security dependencies, API v1 routing, and application lifespans.
"""
from contextlib import asynccontextmanager
from typing import AsyncGenerator
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.config import settings
from backend.app.api.v1 import api_v1_router
from backend.app.api.deps import get_orchestrator
from backend.app.db import create_all_tables, AsyncSessionLocal
from backend.app.security.officers import sync_officer_accounts
from backend.app.domain import Case, IncidentTypeEnum
from backend.app.vision.model_loader import ensure_yolo_model


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """
    Startup & Shutdown lifecycle events.
    """
    # Startup: create vault directories and DB tables
    settings.VAULT_DIR.mkdir(parents=True, exist_ok=True)
    settings.EVIDENCE_DIR.mkdir(parents=True, exist_ok=True)
    settings.REPORTS_DIR.mkdir(parents=True, exist_ok=True)

    # Create all ORM tables (idempotent — safe on every restart)
    await create_all_tables()

    # Rebuild in-memory DSA state from persisted database records
    orchestrator = get_orchestrator()
    async with AsyncSessionLocal() as session:
        await sync_officer_accounts(session)
        await orchestrator.rebuild_from_db(session)

        # Ensure default demo cases are seeded if empty
        if "CASE-MH-8821" not in orchestrator.cases:
            case_1 = Case(
                case_number="CASE-MH-8821",
                title="Operation Trishul Hawala // Reserve Bank Clearing Vault Sub-Level 2",
                incident_type=IncidentTypeEnum.BURGLARY,
                description="High-profile unauthorized penetration into Reserve Bank Clearing Vault Sub-Level 2 at BKC Mumbai.",
                lead_investigator_id="OFF-8821",
                incident_location={"address": "Bandra Kurla Complex (BKC), Mumbai", "lat": 19.0657, "lng": 72.8687},
            )
            await orchestrator.register_case_db(case_1, session)

        if "CR-2026-8821" not in orchestrator.cases:
            case_alias = Case(
                case_number="CR-2026-8821",
                title="Operation Trishul Hawala // Reserve Bank Clearing Vault Sub-Level 2",
                incident_type=IncidentTypeEnum.BURGLARY,
                description="High-profile unauthorized penetration into Reserve Bank Clearing Vault Sub-Level 2 at BKC Mumbai.",
                lead_investigator_id="OFF-8821",
                incident_location={"address": "Bandra Kurla Complex (BKC), Mumbai", "lat": 19.0657, "lng": 72.8687},
            )
            await orchestrator.register_case_db(case_alias, session)

        await session.commit()

    # Ensure YOLO11n ONNX model is present (downloads ~6MB on first run)
    ensure_yolo_model()

    yield

    # Shutdown: Clean up any active state if needed
    pass


def create_application() -> FastAPI:
    app = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        description="Chronological Heterogeneous Reconstruction, Object-oriented Network Orchestration & Synthesis System",
        docs_url="/docs",
        redoc_url="/redoc",
        openapi_url="/openapi.json",
        lifespan=lifespan,
    )

    # CORS Middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        # Authentication uses bearer tokens; the frontend does not use cookies.
        # Disabling credentialed CORS also makes wildcard development origins valid.
        allow_credentials=False,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Mount API v1 router
    app.include_router(api_v1_router, prefix=settings.API_V1_STR)

    @app.get("/health", tags=["Health"])
    async def health_check() -> dict[str, str]:
        return {
            "status": "healthy",
            "service": settings.APP_NAME,
            "version": settings.APP_VERSION,
        }

    return app


app = create_application()
