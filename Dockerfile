FROM php:8.3-apache

RUN apt-get update && apt-get install -y --no-install-recommends \
    libpng-dev libjpeg62-turbo-dev libfreetype6-dev libwebp-dev \
    libzip-dev libonig-dev libicu-dev unzip \
    && docker-php-ext-configure gd --with-freetype --with-jpeg --with-webp \
    && docker-php-ext-install -j"$(nproc)" mysqli pdo_mysql gd zip mbstring intl opcache \
    && rm -rf /var/lib/apt/lists/*

RUN a2enmod rewrite headers expires deflate

COPY docker/vhost.conf /etc/apache2/sites-available/000-default.conf
COPY docker/php.ini /usr/local/etc/php/conf.d/sportline.ini
COPY docker/first-run.php /usr/local/bin/first-run.php
COPY docker/entrypoint.sh /usr/local/bin/sportline-entrypoint
RUN chmod +x /usr/local/bin/sportline-entrypoint

CMD ["sportline-entrypoint"]
