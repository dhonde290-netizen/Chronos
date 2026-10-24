# Convenience runner for PostgreSQL CLI (psql)
$pgBin = Resolve-Path "$PSScriptRoot\.pgsql\*\bin" | Select-Object -First 1
if (-not $pgBin) {
    Write-Error "PostgreSQL binaries not found in .pgsql directory."
    exit 1
}
& "$pgBin\psql.exe" -U postgres -h 127.0.0.1 -p 5432 -d chronos_forensics $args
