$ErrorActionPreference = "Stop"

$ServiceName = "postgresql-x64-18"
$PgDataDir = "C:\Program Files\PostgreSQL\18\data"
$PgHbaPath = "$PgDataDir\pg_hba.conf"
$PgHbaBackup = "$PgDataDir\pg_hba.conf.bak"
$PsqlPath = "C:\Program Files\PostgreSQL\18\bin\psql.exe"

Write-Host "Backing up pg_hba.conf..." -ForegroundColor Cyan
Copy-Item -Path $PgHbaPath -Destination $PgHbaBackup -Force

Write-Host "Modifying pg_hba.conf to trust local connections temporarily..." -ForegroundColor Cyan
(Get-Content $PgHbaPath) -replace 'scram-sha-256', 'trust' -replace 'md5', 'trust' | Set-Content $PgHbaPath

Write-Host "Restarting PostgreSQL Service..." -ForegroundColor Cyan
Restart-Service -Name $ServiceName -Force
Start-Sleep -Seconds 3

Write-Host "Resetting postgres user password to 'postgres'..." -ForegroundColor Cyan
& $PsqlPath -U postgres -c "ALTER USER postgres WITH PASSWORD 'postgres';"
if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to reset password! Restoring backup..." -ForegroundColor Red
} else {
    Write-Host "Password successfully reset!" -ForegroundColor Green
}

Write-Host "Restoring original pg_hba.conf..." -ForegroundColor Cyan
Copy-Item -Path $PgHbaBackup -Destination $PgHbaPath -Force

Write-Host "Restarting PostgreSQL Service to apply original security settings..." -ForegroundColor Cyan
Restart-Service -Name $ServiceName -Force

Write-Host "Done! The password for the 'postgres' user is now 'postgres'." -ForegroundColor Green
