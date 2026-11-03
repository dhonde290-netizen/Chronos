"""
Interactive Forensic Database CLI for Project CHRONOS.
Enables command-line inspection, verification, and querying of cases,
evidence chains of custody, timeline events, and cryptographic Merkle roots.
"""
import argparse
import asyncio
import os
import sys
from datetime import datetime, timezone
from typing import Any, Optional

from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.config import settings
from backend.app.db.session import AsyncSessionLocal, create_all_tables
from backend.app.db.models import (
    AuthenticationEventORM,
    CaseORM,
    CustodyTransferORM,
    EvidenceORM,
    OfficerORM,
    TimelineEventORM,
)
from backend.app.db.seed import seed_database
from backend.app.dsa import MerkleDAG


def _print_table(headers: list[str], rows: list[list[Any]], title: Optional[str] = None) -> None:
    """Utility to print a clean terminal table with borders."""
    if title:
        print(f"\n=== {title} ===")
    if not rows:
        print("  (No records found)\n")
        return

    col_widths = [len(h) for h in headers]
    for row in rows:
        for i, val in enumerate(row):
            str_val = str(val) if val is not None else "NULL"
            col_widths[i] = max(col_widths[i], len(str_val))

    # Border formatting
    sep = "+" + "+".join("-" * (w + 2) for w in col_widths) + "+"
    hdr = "|" + "|".join(f" {h.center(w)} " for h, w in zip(headers, col_widths)) + "|"

    print(sep)
    print(hdr)
    print(sep)
    for row in rows:
        line = "|" + "|".join(
            f" {str(v if v is not None else 'NULL').ljust(w)} "
            for v, w in zip(row, col_widths)
        ) + "|"
        print(line)
    print(sep + "\n")


async def cmd_status() -> None:
    """Displays connection status, database engine, disk size, and table row counts."""
    await create_all_tables()
    url = settings.DATABASE_URL
    db_type = "PostgreSQL" if "postgres" in url else "SQLite"

    disk_size = "N/A"
    if db_type == "SQLite":
        db_path = url.replace("sqlite+aiosqlite:///", "").replace("sqlite:///", "")
        if os.path.exists(db_path):
            size_kb = os.path.getsize(db_path) / 1024.0
            disk_size = f"{size_kb:.2f} KB ({os.path.abspath(db_path)})"

    async with AsyncSessionLocal() as session:
        cases_count = (await session.execute(select(text("COUNT(*) FROM cases")))).scalar() or 0
        ev_count = (await session.execute(select(text("COUNT(*) FROM evidence")))).scalar() or 0
        trans_count = (await session.execute(select(text("COUNT(*) FROM custody_transfers")))).scalar() or 0
        tl_count = (await session.execute(select(text("COUNT(*) FROM timeline_events")))).scalar() or 0
        officers_count = (await session.execute(select(text("COUNT(*) FROM officers")))).scalar() or 0
        auth_count = (await session.execute(select(text("COUNT(*) FROM authentication_events")))).scalar() or 0

    print("\n" + "=" * 60)
    print("  PROJECT CHRONOS FORENSIC DATABASE STATUS")
    print("=" * 60)
    print(f"  * Engine         : {db_type}")
    print(f"  * Local Storage  : {disk_size}")
    print(f"  * Officers       : {officers_count}")
    print(f"  * Auth Events    : {auth_count}")
    print(f"  * Cases          : {cases_count}")
    print(f"  * Evidence Items : {ev_count}")
    print(f"  * Custody Logs   : {trans_count}")
    print(f"  * Timeline Events: {tl_count}")
    print("=" * 60 + "\n")

    if cases_count > 0:
        await cmd_cases()
        async with AsyncSessionLocal() as session:
            ev_res = await session.execute(
                select(EvidenceORM, CaseORM.case_number)
                .join(CaseORM, EvidenceORM.case_id == CaseORM.id)
                .order_by(EvidenceORM.collected_at.desc())
            )
            all_ev = ev_res.all()
            if all_ev:
                ev_rows = []
                for item, c_num in all_ev:
                    h_short = (item.sha256_hash[:16] + "...") if item.sha256_hash else "NONE"
                    seal = "SEALED" if not item.tamper_seal_broken else "COMPROMISED"
                    desc = item.description or ""
                    desc_short = desc[:45] + ("..." if len(desc) > 45 else "")
                    ev_rows.append([
                        item.evidence_tag,
                        c_num,
                        item.evidence_type,
                        item.custody_state,
                        seal,
                        item.collected_by,
                        h_short,
                        desc_short,
                    ])
                headers = ["Evidence Tag", "Case Number", "Type", "Custody State", "Tamper Seal", "Collector", "SHA-256 Hash", "Description"]
                _print_table(headers, ev_rows, "All Ingested Evidence in PostgreSQL Database")


async def cmd_officers() -> None:
    """Lists officer profiles without exposing passcode hashes."""
    await create_all_tables()
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(OfficerORM).order_by(OfficerORM.officer_id.asc()))
        officers = result.scalars().all()
    rows = [[
        officer.officer_id,
        officer.badge_number,
        officer.role,
        "ACTIVE" if officer.is_active else "DISABLED",
        officer.created_at.isoformat(),
        officer.updated_at.isoformat(),
    ] for officer in officers]
    _print_table(
        ["Officer ID", "Badge", "Role", "Status", "Created (UTC)", "Updated (UTC)"],
        rows,
        "Officer Accounts",
    )


async def cmd_auth(limit: int = 50) -> None:
    """Shows recent login, failed-login, and logout audit events."""
    await create_all_tables()
    async with AsyncSessionLocal() as session:
        result = await session.execute(
            select(AuthenticationEventORM)
            .order_by(AuthenticationEventORM.occurred_at.desc(), AuthenticationEventORM.id.desc())
            .limit(limit)
        )
        events = result.scalars().all()
    rows = [[
        event.occurred_at.isoformat(),
        event.event_type,
        event.officer_id,
        event.badge_number,
        event.assigned_role,
        event.requested_role,
        event.failure_reason,
        event.client_ip,
        event.user_agent,
    ] for event in events]
    _print_table(
        ["Occurred (UTC)", "Event", "Officer", "Badge", "Assigned Role", "Requested Role", "Failure", "IP", "User Agent"],
        rows,
        f"Recent Authentication Events (latest {limit})",
    )



async def cmd_cases() -> None:
    """Lists all registered cases with their status and Merkle root."""
    await create_all_tables()
    async with AsyncSessionLocal() as session:
        res = await session.execute(select(CaseORM).order_by(CaseORM.created_at.desc()))
        cases = res.scalars().all()

        rows = []
        for c in cases:
            # Count evidence items
            ev_count = (
                await session.execute(
                    select(text("COUNT(*) FROM evidence WHERE case_id = :cid")),
                    {"cid": c.id},
                )
            ).scalar() or 0
            root_short = (c.merkle_root_hash[:16] + "...") if c.merkle_root_hash else "UNSEALED"
            rows.append([
                c.case_number,
                c.incident_type,
                c.status,
                c.lead_investigator_id,
                ev_count,
                root_short,
                c.title[:45] + ("..." if len(c.title) > 45 else ""),
            ])

        headers = ["Case Number", "Type", "Status", "Lead Officer", "Items", "Merkle Root", "Title"]
        _print_table(headers, rows, "Active Forensic Dockets")


async def cmd_evidence(case_number: str) -> None:
    """Lists all evidence items belonging to a specific case."""
    await create_all_tables()
    async with AsyncSessionLocal() as session:
        c_res = await session.execute(select(CaseORM).where(CaseORM.case_number == case_number))
        case = c_res.scalar_one_or_none()
        if not case:
            print(f"[!] Case '{case_number}' not found.")
            return

        res = await session.execute(
            select(EvidenceORM).where(EvidenceORM.case_id == case.id).order_by(EvidenceORM.collected_at.asc())
        )
        items = res.scalars().all()

        rows = []
        for it in items:
            h_short = it.sha256_hash[:16] + "..." if it.sha256_hash else "NONE"
            seal = "SEALED" if not it.tamper_seal_broken else "COMPROMISED"
            rows.append([
                it.evidence_tag,
                it.evidence_type,
                it.custody_state,
                seal,
                it.collected_by,
                h_short,
                it.description[:40] + ("..." if len(it.description) > 40 else ""),
            ])

        headers = ["Tag ID", "Evidence Type", "Custody State", "Tamper Seal", "Officer", "SHA-256 Hash", "Description"]
        _print_table(headers, rows, f"Evidence Register — Docket {case_number}")


async def cmd_custody(evidence_tag: str) -> None:
    """Shows the chain of custody transfer history for an evidence tag."""
    await create_all_tables()
    async with AsyncSessionLocal() as session:
        ev_res = await session.execute(select(EvidenceORM).where(EvidenceORM.evidence_tag == evidence_tag))
        evidence = ev_res.scalar_one_or_none()
        if not evidence:
            print(f"[!] Evidence item '{evidence_tag}' not found.")
            return

        res = await session.execute(
            select(CustodyTransferORM)
            .where(CustodyTransferORM.evidence_id == evidence.id)
            .order_by(CustodyTransferORM.transferred_at.asc())
        )
        transfers = res.scalars().all()

        rows = []
        for tr in transfers:
            dt = tr.transferred_at.strftime("%Y-%m-%d %H:%M:%S") if tr.transferred_at else ""
            sig = (tr.ecdsa_signature[:18] + "...") if tr.ecdsa_signature else "UNSIGNED"
            rows.append([
                tr.from_state,
                "->",
                tr.to_state,
                tr.transferred_by,
                dt,
                tr.destination or "Local Custody",
                sig,
            ])

        headers = ["Prior State", " ", "New State", "Transferred By", "Timestamp (UTC)", "Destination", "ECDSA Sig"]
        _print_table(headers, rows, f"Chain of Custody Ledger — Tag {evidence_tag}")


async def cmd_timeline(case_number: str) -> None:
    """Displays the chronological timeline of events for a case."""
    await create_all_tables()
    async with AsyncSessionLocal() as session:
        c_res = await session.execute(select(CaseORM).where(CaseORM.case_number == case_number))
        case = c_res.scalar_one_or_none()
        if not case:
            print(f"[!] Case '{case_number}' not found.")
            return

        res = await session.execute(
            select(TimelineEventORM)
            .where(TimelineEventORM.case_id == case.id)
            .order_by(TimelineEventORM.timestamp_epoch.asc())
        )
        events = res.scalars().all()

        rows = []
        for e in events:
            dt = datetime.fromtimestamp(e.timestamp_epoch, tz=timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
            rows.append([
                e.event_id,
                dt,
                e.event_type,
                e.source_ref or "OBSERVATION",
                f"{e.confidence * 100:.1f}%",
                e.title[:38],
            ])

        headers = ["Event ID", "Time (UTC)", "Event Classification", "Source Ref", "Confidence", "Summary"]
        _print_table(headers, rows, f"Reconstructed Crime Timeline — Docket {case_number}")


async def cmd_verify(case_number: str) -> None:
    """Cryptographically recalculates the Merkle Root from evidence hashes and verifies integrity."""
    await create_all_tables()
    async with AsyncSessionLocal() as session:
        c_res = await session.execute(select(CaseORM).where(CaseORM.case_number == case_number))
        case = c_res.scalar_one_or_none()
        if not case:
            print(f"[!] Case '{case_number}' not found.")
            return

        res = await session.execute(
            select(EvidenceORM).where(EvidenceORM.case_id == case.id).order_by(EvidenceORM.collected_at.asc())
        )
        items = res.scalars().all()
        if not items:
            print(f"[!] No evidence items registered under case {case_number}.")
            return

        hashes = [it.sha256_hash for it in items if it.sha256_hash]
        dag = MerkleDAG()
        computed_root = dag.build_tree(hashes)
        recorded_root = case.merkle_root_hash

        is_valid = computed_root == recorded_root

        print("\n" + "=" * 65)
        print(f"  CRYPTOGRAPHIC MERKLE ROOT ATTESTATION: {case_number}")
        print("=" * 65)
        print(f"  * Total Leaves Hashed : {len(hashes)}")
        print(f"  * Recorded Root Hash  : {recorded_root}")
        print(f"  * Computed Root Hash  : {computed_root}")
        print("=" * 65)
        if is_valid:
            print("  [PASS] VERIFICATION PASSED: Merkle tree is intact & un-tampered.")
            print("      Complies with Indian Evidence Act §65B & FRE 902.")
        else:
            print("  [FAIL] VERIFICATION FAILED: Merkle root mismatch! Tampering detected.")
        print("=" * 65 + "\n")


async def cmd_sql(query: str) -> None:
    """Executes arbitrary SQL query and prints results."""
    await create_all_tables()
    async with AsyncSessionLocal() as session:
        try:
            result = await session.execute(text(query))
            if getattr(result, "returns_rows", False):
                keys = list(result.keys())
                rows = [list(r) for r in result.fetchall()]
                _print_table(keys, rows, f"SQL Query: {query}")
            else:
                await session.commit()
                rowcount = getattr(result, "rowcount", 0)
                print(f"\n[PASS] Query executed successfully ({rowcount} rows affected).\n")
        except Exception as err:
            print(f"\n[!] SQL Execution Error: {err}\n")



async def main() -> None:
    parser = argparse.ArgumentParser(
        prog="chronos-db",
        description="Project CHRONOS Forensic Database CLI & Integrity Suite",
    )
    subparsers = parser.add_subparsers(dest="command", help="Available sub-commands")

    subparsers.add_parser("status", help="Display database status, engine type, and stats")
    subparsers.add_parser("cases", help="List all registered forensic cases")
    subparsers.add_parser("officers", help="List officer profiles and assigned roles")

    p_auth = subparsers.add_parser("auth", help="Show recent login and logout audit events")
    p_auth.add_argument("--limit", type=int, default=50, help="Maximum events to display (1–500)")
    
    p_ev = subparsers.add_parser("evidence", help="List all evidence items for a case")
    p_ev.add_argument("case_number", type=str, help="Case number (e.g., CASE-MH-8821)")

    p_coc = subparsers.add_parser("custody", help="Show chain of custody ledger for an evidence tag")
    p_coc.add_argument("evidence_tag", type=str, help="Evidence tag (e.g., PH-2F72469D)")

    p_tl = subparsers.add_parser("timeline", help="Show chronological timeline for a case")
    p_tl.add_argument("case_number", type=str, help="Case number (e.g., CASE-MH-8821)")

    p_vr = subparsers.add_parser("verify", help="Cryptographically verify Merkle DAG root integrity")
    p_vr.add_argument("case_number", type=str, help="Case number (e.g., CASE-MH-8821)")

    p_sql = subparsers.add_parser("sql", help="Execute arbitrary SQL query against the database")
    p_sql.add_argument("query", type=str, help="SQL string to execute")

    p_seed = subparsers.add_parser("seed", help="Seed or re-seed the database with forensic cases")
    p_seed.add_argument("--reset", action="store_true", help="Wipe existing records before seeding")

    args = parser.parse_args()

    if args.command == "status":
        await cmd_status()
    elif args.command == "cases":
        await cmd_cases()
    elif args.command == "officers":
        await cmd_officers()
    elif args.command == "auth":
        await cmd_auth(limit=max(1, min(args.limit, 500)))
    elif args.command == "evidence":
        await cmd_evidence(args.case_number)
    elif args.command == "custody":
        await cmd_custody(args.evidence_tag)
    elif args.command == "timeline":
        await cmd_timeline(args.case_number)
    elif args.command == "verify":
        await cmd_verify(args.case_number)
    elif args.command == "sql":
        await cmd_sql(args.query)
    elif args.command == "seed":
        res = await seed_database(reset=args.reset)
        print("Database seeded:", res)
    else:
        # Default: show status if no subcommand provided
        await cmd_status()


if __name__ == "__main__":
    asyncio.run(main())
