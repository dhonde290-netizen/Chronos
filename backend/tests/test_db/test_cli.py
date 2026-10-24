"""
Tests for Chronos Forensic Database Seeder and CLI Suite.
"""
import pytest
from backend.app.db.seed import seed_database
from backend.app.db.cli import (
    cmd_status,
    cmd_cases,
    cmd_evidence,
    cmd_custody,
    cmd_timeline,
    cmd_verify,
    cmd_sql,
)


@pytest.mark.asyncio
async def test_seed_database_execution():
    res = await seed_database(reset=True)
    assert res["status"] == "seeded"
    assert res["cases"] == 2
    assert res["evidence"] == 7
    assert res["custody_transfers"] >= 3
    assert res["timeline_events"] >= 4


@pytest.mark.asyncio
async def test_cli_commands_smoke(capsys):
    # Ensure commands execute cleanly without exceptions
    await cmd_status()
    out = capsys.readouterr().out
    assert "PROJECT CHRONOS FORENSIC DATABASE STATUS" in out

    await cmd_cases()
    out = capsys.readouterr().out
    assert "CASE-MH-8821" in out

    await cmd_evidence("CASE-MH-8821")
    out = capsys.readouterr().out
    assert "PH-2F72469D" in out

    await cmd_custody("PH-2F72469D")
    out = capsys.readouterr().out
    assert "SCENE_COLLECTED" in out

    await cmd_timeline("CASE-MH-8821")
    out = capsys.readouterr().out
    assert "EVT-01" in out

    await cmd_verify("CASE-MH-8821")
    out = capsys.readouterr().out
    assert "VERIFICATION PASSED" in out

    await cmd_sql("SELECT count(*) FROM cases")
    out = capsys.readouterr().out
    assert "SQL Query" in out
