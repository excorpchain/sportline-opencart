# Восстановление базы: .\scripts\restore-db.ps1 backups\<дата>\database.sql
param([Parameter(Mandatory = $true)][string]$File)
$ErrorActionPreference = 'Stop'
if (-not (Test-Path $File)) { throw "Нет файла $File" }
docker cp $File sportline_db:/tmp/restore.sql
docker exec sportline_db sh -c 'mariadb -uroot -p"$MARIADB_ROOT_PASSWORD" --default-character-set=utf8mb4 "$MARIADB_DATABASE" < /tmp/restore.sql && rm /tmp/restore.sql'
if ($LASTEXITCODE) { throw 'База не восстановлена.' }
Write-Host 'База восстановлена.'
