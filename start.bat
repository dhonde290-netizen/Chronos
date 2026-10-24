@echo off
title Project CHRONOS Launcher
echo ========================================================
echo  Starting Project CHRONOS (Backend + Frontend)
echo ========================================================

if not exist "%~dp0.venv\Scripts\python.exe" (
    echo [ERROR] Virtual environment not found at .venv.
    echo Please create it first: python -m venv .venv
    pause
    exit /b 1
)

echo [1/2] Launching Python FastAPI Backend (http://127.0.0.1:8000)...
start "CHRONOS - FastAPI Backend" cmd /k "cd /d %~dp0 && .venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload"

echo [2/2] Launching Frontend Development Server...
start "CHRONOS - Frontend (Vite)" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ========================================================
echo  CHRONOS services have been launched in separate terminals!
echo   * Web Terminal: http://localhost:5173
echo   * Backend Docs: http://localhost:8000/docs
echo ========================================================
