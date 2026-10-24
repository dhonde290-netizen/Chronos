# Project CHRONOS PowerShell Launcher
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "  Starting Project CHRONOS (Backend + Frontend)" -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan

$rootDir = $PSScriptRoot

if (-not (Test-Path "$rootDir\.venv\Scripts\python.exe")) {
    Write-Error "[ERROR] Virtual environment not found at .venv. Please create it first: python -m venv .venv"
    exit 1
}

Write-Host "[1/2] Launching Python FastAPI Backend on http://127.0.0.1:8000 ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$rootDir'; .venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload"

Write-Host "[2/2] Launching Frontend Development Server ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$rootDir\frontend'; npm run dev"

Write-Host "`n========================================================" -ForegroundColor Cyan
Write-Host "  Both servers launched in dedicated PowerShell windows!" -ForegroundColor Yellow
Write-Host "   * Web Terminal: http://localhost:5173" -ForegroundColor Green
Write-Host "   * Backend Docs: http://localhost:8000/docs" -ForegroundColor Green
Write-Host "========================================================" -ForegroundColor Cyan
