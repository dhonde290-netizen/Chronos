"""
Case Repository — Async CRUD operations for CaseORM.
Provides a clean interface between the orchestrator/routes and the database.
"""
from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from backend.app.db.models import CaseORM


class CaseRepository:
    """
    Async repository for Case persistence.
    """

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def create(self, case_orm: CaseORM) -> CaseORM:
        self._session.add(case_orm)
        await self._session.flush()
        await self._session.refresh(case_orm)
        return case_orm

    async def get_by_id(self, case_id: str) -> Optional[CaseORM]:
        result = await self._session.execute(
            select(CaseORM)
            .where(CaseORM.id == case_id)
            .options(selectinload(CaseORM.evidence_items))
        )
        return result.scalar_one_or_none()

    async def get_by_case_number(self, case_number: str) -> Optional[CaseORM]:
        result = await self._session.execute(
            select(CaseORM)
            .where(CaseORM.case_number == case_number)
            .options(selectinload(CaseORM.evidence_items))
        )
        return result.scalar_one_or_none()

    async def list_all(self) -> list[CaseORM]:
        result = await self._session.execute(
            select(CaseORM).order_by(CaseORM.created_at.desc())
            .options(selectinload(CaseORM.evidence_items))
        )
        return list(result.scalars().all())

    async def update_merkle_root(self, case_number: str, merkle_root: str) -> None:
        case = await self.get_by_case_number(case_number)
        if case:
            case.merkle_root_hash = merkle_root
            await self._session.flush()

    async def seal_for_court(
        self,
        case_number: str,
        attestation_signature: str,
        merkle_root: str,
    ) -> Optional[CaseORM]:
        case = await self.get_by_case_number(case_number)
        if case:
            case.is_court_sealed = True
            case.status = "SEALED_FOR_COURT"
            case.court_attestation_signature = attestation_signature
            case.merkle_root_hash = merkle_root
            await self._session.flush()
        return case

    async def exists(self, case_number: str) -> bool:
        result = await self._session.execute(
            select(CaseORM.id).where(CaseORM.case_number == case_number)
        )
        return result.scalar_one_or_none() is not None

    async def delete(self, case_orm: CaseORM) -> None:
        await self._session.delete(case_orm)
        await self._session.flush()
