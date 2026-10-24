@echo off
title Project CHRONOS Launcher
echo ========================================================
echo   Starting Project CHRONOS (PostgreSQL + Backend + UI)
echo ========================================================

set "PYTHON_EXE=python"
if exist "%~dp0.venv\Scripts\python.exe" (
    set "PYTHON_EXE=%~dp0.venv\Scripts\python.exe"
)

REM 1. Start PostgreSQL if local cluster exists
for /d %%D in ("%~dp0.pgsql\*") do (
    if exist "%%D\bin\pg_ctl.exe" (
        "%%D\bin\pg_isready.exe" -h 127.0.0.1 -p 5432 -U postgres >nul 2>&1
        if errorlevel 1 (
            echo [1/3] Starting local PostgreSQL Database Cluster...
            "%%D\bin\pg_ctl.exe" -D "%~dp0.pgsql\data" -l "%~dp0.pgsql\pg.log" start
        ) else (
            echo [1/3] PostgreSQL Database is active on port 5432.
        )
    )
)

echo [2/3] Launching Python FastAPI Backend (http://127.0.0.1:8000)...
start "CHRONOS - FastAPI Backend" cmd /k "cd /d %~dp0 && %PYTHON_EXE% -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload"

echo [3/3] Launching Frontend Development Server...
start "CHRONOS - Frontend (Vite)" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ========================================================
echo  CHRONOS services have been launched in separate terminals!
echo   * Web Terminal: http://localhost:5173
echo   * Backend Docs: http://localhost:8000/docs
echo   * Database CLI: psql.bat OR python chronos_db.py status
echo ========================================================
