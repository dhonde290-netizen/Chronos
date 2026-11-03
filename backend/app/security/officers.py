"""Synchronize configured officer accounts into the durable officer table."""
import hashlib
import hmac
from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.config import settings
from backend.app.db.models import OfficerORM
from backend.app.security.passwords import hash_passcode


def _credential_fingerprint(officer_id: str, passcode: str) -> str:
    material = f"{officer_id}:{passcode}".encode("utf-8")
    return hmac.new(settings.SECRET_KEY.encode("utf-8"), material, hashlib.sha256).hexdigest()


async def sync_officer_accounts(session: AsyncSession) -> None:
    """Upsert configured identities and disable accounts removed from configuration."""
    result = await session.execute(select(OfficerORM))
    existing = {officer.officer_id: officer for officer in result.scalars().all()}
    configured = settings.OFFICER_ACCOUNTS
    now = datetime.now(timezone.utc)

    for officer_id, officer in existing.items():
        if officer_id not in configured and officer.is_active:
            officer.is_active = False
            officer.updated_at = now

    for officer_id, account in configured.items():
        fingerprint = _credential_fingerprint(officer_id, account["passcode"])
        officer = existing.get(officer_id)
        if officer is None:
            officer = OfficerORM(
                officer_id=officer_id,
                badge_number=account["badge_number"],
                role=account["role"],
                passcode_hash=hash_passcode(account["passcode"]),
                credential_fingerprint=fingerprint,
                is_active=True,
            )
            session.add(officer)
            continue

        changed = False
        if not hmac.compare_digest(officer.credential_fingerprint, fingerprint):
            officer.passcode_hash = hash_passcode(account["passcode"])
            officer.credential_fingerprint = fingerprint
            changed = True
        if officer.badge_number != account["badge_number"]:
            officer.badge_number = account["badge_number"]
            changed = True
        if officer.role != account["role"]:
            officer.role = account["role"]
            changed = True
        if not officer.is_active:
            officer.is_active = True
            changed = True
        if changed:
            officer.updated_at = now

    await session.commit()
