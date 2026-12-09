"""
Evidence Repository — Async CRUD for EvidenceORM, CustodyTransferORM, and TimelineEventORM.
"""
from typing import Optional
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from backend.app.db.models import EvidenceORM, CustodyTransferORM, TimelineEventORM


class EvidenceRepository:
    """
    Async repository for Evidence, Custody Transfers, and Timeline Events.
    """

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    # ------------------------------------------------------------------ Evidence
    async def create(self, evidence: EvidenceORM) -> EvidenceORM:
        self._session.add(evidence)
        await self._session.flush()
        await self._session.refresh(evidence)
        return evidence

    async def get_by_tag(self, evidence_tag: str) -> Optional[EvidenceORM]:
        result = await self._session.execute(
            select(EvidenceORM).where(EvidenceORM.evidence_tag == evidence_tag)
        )
        return result.scalar_one_or_none()

    async def list_by_case(self, case_id: str) -> list[EvidenceORM]:
        result = await self._session.execute(
            select(EvidenceORM)
            .where(EvidenceORM.case_id == case_id)
            .order_by(EvidenceORM.collected_at.asc())
        )
        return list(result.scalars().all())

    async def get_by_sha256(self, sha256_hash: str) -> Optional[EvidenceORM]:
        result = await self._session.execute(
            select(EvidenceORM).where(EvidenceORM.sha256_hash == sha256_hash)
        )
        return result.scalar_one_or_none()

    async def update_custody_state(self, evidence_id: str, new_state: str) -> None:
        result = await self._session.execute(
            select(EvidenceORM).where(EvidenceORM.id == evidence_id)
        )
        ev = result.scalar_one_or_none()
        if ev:
            ev.custody_state = new_state
            await self._session.flush()

    # ------------------------------------------------------------------ Custody Transfer Log
    async def log_custody_transfer(self, transfer: CustodyTransferORM) -> CustodyTransferORM:
        self._session.add(transfer)
        await self._session.flush()
        await self._session.refresh(transfer)
        return transfer

    async def list_transfers_by_evidence(self, evidence_id: str) -> list[CustodyTransferORM]:
        result = await self._session.execute(
            select(CustodyTransferORM)
            .where(CustodyTransferORM.evidence_id == evidence_id)
            .order_by(CustodyTransferORM.transferred_at.asc())
        )
        return list(result.scalars().all())

    # ------------------------------------------------------------------ Timeline Events
    async def create_timeline_event(self, event: TimelineEventORM) -> TimelineEventORM:
        self._session.add(event)
        await self._session.flush()
        await self._session.refresh(event)
        return event

    async def list_timeline_by_case(self, case_id: str) -> list[TimelineEventORM]:
        """Returns all timeline events for a case sorted chronologically."""
        result = await self._session.execute(
            select(TimelineEventORM)
            .where(TimelineEventORM.case_id == case_id)
            .order_by(TimelineEventORM.timestamp_epoch.asc())
        )
        return list(result.scalars().all())

    async def list_all_timeline_events(self) -> list[TimelineEventORM]:
        """Returns all timeline events across all cases sorted chronologically."""
        result = await self._session.execute(
            select(TimelineEventORM).order_by(TimelineEventORM.timestamp_epoch.asc())
        )
        return list(result.scalars().all())

    async def get_timeline_event(self, case_id: str, event_id: str) -> Optional[TimelineEventORM]:
        result = await self._session.execute(
            select(TimelineEventORM).where(
                TimelineEventORM.case_id == case_id,
                or_(TimelineEventORM.event_id == event_id, TimelineEventORM.id == event_id),
            )
        )
        return result.scalar_one_or_none()

    async def delete_timeline_event(self, event: TimelineEventORM) -> None:
        await self._session.delete(event)
        await self._session.flush()
