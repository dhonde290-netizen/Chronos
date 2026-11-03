"""Persistence helpers for authentication audit events."""
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.db.models import AuthenticationEventORM


class AuthenticationAuditRepository:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def record(self, event: AuthenticationEventORM) -> AuthenticationEventORM:
        self._session.add(event)
        await self._session.flush()
        await self._session.refresh(event)
        return event

    async def list_recent(self, limit: int = 100, offset: int = 0) -> list[AuthenticationEventORM]:
        result = await self._session.execute(
            select(AuthenticationEventORM)
            .order_by(AuthenticationEventORM.occurred_at.desc(), AuthenticationEventORM.id.desc())
            .limit(limit)
            .offset(offset)
        )
        return list(result.scalars().all())

    async def is_session_logged_out(self, session_id: str) -> bool:
        result = await self._session.execute(
            select(AuthenticationEventORM.id)
            .where(
                AuthenticationEventORM.session_id == session_id,
                AuthenticationEventORM.event_type == "LOGOUT",
            )
            .limit(1)
        )
        return result.scalar_one_or_none() is not None
