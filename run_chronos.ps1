# Project CHRONOS PowerShell Launcher
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "  Starting Project CHRONOS (PostgreSQL + Backend + UI)  " -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan

$rootDir = $PSScriptRoot

# Determine Python executable
$pythonExe = "python"
if (Test-Path "$rootDir\.venv\Scripts\python.exe") {
    $pythonExe = "$rootDir\.venv\Scripts\python.exe"
}

# 1. Start local PostgreSQL cluster if present
$pgBin = Resolve-Path "$rootDir\.pgsql\*\bin" -ErrorAction SilentlyContinue | Select-Object -First 1
if ($pgBin -and (Test-Path "$rootDir\.pgsql\data")) {
    & "$pgBin\pg_isready.exe" -h 127.0.0.1 -p 5432 -U postgres 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[1/3] Starting local PostgreSQL Database Cluster on port 5432..." -ForegroundColor Yellow
        & "$pgBin\pg_ctl.exe" -D "$rootDir\.pgsql\data" -l "$rootDir\.pgsql\pg.log" start
        Start-Sleep -Seconds 1
    } else {
        Write-Host "[1/3] PostgreSQL Database is active and listening on port 5432." -ForegroundColor Green
    }
}

Write-Host "[2/3] Launching Python FastAPI Backend on http://127.0.0.1:8000 ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$rootDir'; & '$pythonExe' -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload"

Write-Host "[3/3] Launching Frontend Development Server ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$rootDir\frontend'; npm run dev"

Write-Host "`n========================================================" -ForegroundColor Cyan
Write-Host "  CHRONOS services launched in dedicated PowerShell windows!" -ForegroundColor Yellow
Write-Host "   * Web Terminal: http://localhost:5173" -ForegroundColor Green
Write-Host "   * Backend Docs: http://localhost:8000/docs" -ForegroundColor Green
Write-Host "   * Database CLI: .\psql.ps1 OR python chronos_db.py status" -ForegroundColor Green
Write-Host "========================================================" -ForegroundColor Cyan
