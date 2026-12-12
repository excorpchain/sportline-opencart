#!/bin/sh
# Готовит папки и при первом запуске создаёт администратора из .env
set -e
for d in cache logs session upload download backup marketplace; do mkdir -p "/var/www/storage/$d"; done
mkdir -p /var/www/html/image/cache
chown -R www-data:www-data /var/www/storage /var/www/html/image 2>/dev/null || true
php /usr/local/bin/first-run.php
exec apache2-foreground
