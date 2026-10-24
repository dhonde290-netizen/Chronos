"""
Project CHRONOS Forensic Database CLI.
Root launcher for database operations, inspections, and Antigravity query execution.

Usage examples:
  python chronos_db.py status
  python chronos_db.py cases
  python chronos_db.py evidence CASE-MH-8821
  python chronos_db.py custody PH-2F72469D
  python chronos_db.py timeline CASE-MH-8821
  python chronos_db.py verify CASE-MH-8821
  python chronos_db.py sql "SELECT count(*) FROM evidence"
  python chronos_db.py seed --reset
"""
import asyncio
from backend.app.db.cli import main

if __name__ == "__main__":
    asyncio.run(main())
