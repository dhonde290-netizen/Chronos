"""Tests for additive upgrades from databases created by older releases."""
import pytest
from sqlalchemy import inspect, text
from sqlalchemy.ext.asyncio import create_async_engine

from backend.app.db.session import _apply_compatibility_migrations


@pytest.mark.asyncio
async def test_additive_schema_migration_preserves_existing_rows() -> None:
    engine = create_async_engine("sqlite+aiosqlite:///:memory:")
    try:
        async with engine.begin() as connection:
            await connection.execute(text(
                "CREATE TABLE cases (id TEXT PRIMARY KEY, lead_investigator_id TEXT NOT NULL)"
            ))
            await connection.execute(text(
                "INSERT INTO cases (id, lead_investigator_id) VALUES ('case-1', 'OFF-8821')"
            ))
            await connection.execute(text("CREATE TABLE evidence (id TEXT PRIMARY KEY)"))

            await connection.run_sync(_apply_compatibility_migrations)

            case = (await connection.execute(text(
                "SELECT id, assigned_team, metadata FROM cases WHERE id = 'case-1'"
            ))).one()
            evidence_columns = await connection.run_sync(
                lambda sync_connection: {
                    column["name"]
                    for column in inspect(sync_connection).get_columns("evidence")
                }
            )

        assert case.id == "case-1"
        assert case.assigned_team == "[]"
        assert case.metadata == "{}"
        assert "storage_location" in evidence_columns
    finally:
        await engine.dispose()
