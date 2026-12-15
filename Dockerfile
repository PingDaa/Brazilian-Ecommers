FROM php:8.3-cli

# Instal dependensi sistem dan ekstensi PHP untuk Laravel + MySQL
RUN apt-get update && apt-get install -y \
    git \
    unzip \
    libzip-dev \
    libonig-dev \
    libicu-dev \
    default-mysql-client \
    && docker-php-ext-install pdo_mysql mbstring zip intl \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Salin Composer resmi
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Salin seluruh isi folder aplikasi Laravel (web/)
COPY web/ .

# Instal paket PHP Laravel
RUN composer install --no-interaction --prefer-dist --optimize-autoloader

# Pastikan folder storage dan cache dapat ditulis
RUN chmod -R 775 storage bootstrap/cache

EXPOSE 8000

CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8000"]
