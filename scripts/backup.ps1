# Резервная копия базы и файлов в папку backups
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$stamp = Get-Date -Format 'yyyy-MM-dd_HH-mm'
$dir = Join-Path $root "backups\$stamp"
New-Item -ItemType Directory -Force $dir | Out-Null
docker exec sportline_db sh -c 'mariadb-dump -uroot -p"$MARIADB_ROOT_PASSWORD" --single-transaction --default-character-set=utf8mb4 "$MARIADB_DATABASE" > /tmp/sportline.sql'
if ($LASTEXITCODE) { throw 'Не удалось сделать дамп базы. Контейнеры запущены?' }
docker cp sportline_db:/tmp/sportline.sql "$dir\database.sql"
docker exec sportline_db rm /tmp/sportline.sql
& "$env:SystemRoot\System32\tar.exe" -czf "$dir\files.tar.gz" -C $root --exclude=node_modules --exclude=src/image/cache --exclude=storage/cache --exclude=storage/session --exclude=storage/logs .env Dockerfile docker-compose.yml README.md docker scripts src storage
if ($LASTEXITCODE) { throw 'Не удалось собрать архив файлов.' }
Write-Host "Готово: $dir"
