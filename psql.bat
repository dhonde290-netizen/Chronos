@echo off
setlocal enabledelayedexpansion
for /d %%D in ("%~dp0.pgsql\*") do (
    if exist "%%D\bin\psql.exe" (
        "%%D\bin\psql.exe" -U postgres -h 127.0.0.1 -p 5432 -d chronos_forensics %*
        goto :eof
    )
)
echo PostgreSQL binaries not found in .pgsql
