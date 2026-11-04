"""
Database Package for Project CHRONOS.
Exports engine, session factory, models, repositories, and table initializer.
"""
from backend.app.db.base import Base
from backend.app.db.session import engine, AsyncSessionLocal, create_all_tables, get_db_session
from backend.app.db.models import CaseORM, EvidenceORM, CustodyTransferORM, TimelineEventORM, OfficerORM, AuthenticationEventORM, SuspectORM
from backend.app.db.repositories.case_repository import CaseRepository
from backend.app.db.repositories.evidence_repository import EvidenceRepository
from backend.app.db.repositories.authentication_repository import AuthenticationAuditRepository
from backend.app.db.repositories.suspect_repository import SuspectRepository

__all__ = [
    "Base",
    "engine",
    "AsyncSessionLocal",
    "create_all_tables",
    "get_db_session",
    "CaseORM",
    "EvidenceORM",
    "CustodyTransferORM",
    "TimelineEventORM",
    "OfficerORM",
    "AuthenticationEventORM",
    "SuspectORM",
    "CaseRepository",
    "EvidenceRepository",
    "AuthenticationAuditRepository",
    "SuspectRepository",
]
