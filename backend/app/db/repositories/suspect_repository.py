"""Async CRUD operations for case-linked suspect profiles."""
from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.db.models import CaseORM, SuspectORM


class SuspectRepository:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def list_for_case(self, case_id: str) -> list[SuspectORM]:
        result = await self._session.execute(
            select(SuspectORM).where(SuspectORM.case_id == case_id).order_by(SuspectORM.created_at)
        )
        return list(result.scalars().all())

    async def get_for_case(self, case_id: str, suspect_id: str) -> Optional[SuspectORM]:
        result = await self._session.execute(
            select(SuspectORM).where(SuspectORM.case_id == case_id, SuspectORM.id == suspect_id)
        )
        return result.scalar_one_or_none()

    async def save(self, case: CaseORM, suspect_id: str, profile: dict) -> SuspectORM:
        suspect = await self.get_for_case(case.id, suspect_id)
        if suspect is None:
            suspect = SuspectORM(id=suspect_id, case_id=case.id, profile=profile)
            self._session.add(suspect)
        else:
            suspect.profile = profile
        await self._session.flush()
        return suspect

    async def delete(self, suspect: SuspectORM) -> None:
        await self._session.delete(suspect)
        await self._session.flush()
