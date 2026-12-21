# Brazilian Mart — Aplikasi Web E-Commerce & Administrasi Basis Data

**Brazilian Mart** adalah aplikasi web e-commerce oleh-oleh khas Brazil berbasis **3-Tier Architecture** yang dibangun menggunakan **Laravel 13** dan **MySQL 8.0 (InnoDB)**. Sistem ini dirancang untuk mengelola skala data transaksi besar (**1.000.000+ baris** pada tabel `order_items`), menerapkan kontrol akses berbasis peran (**RBAC**), enkripsi data sensitif, pembatasan tampilan melalui *Database View*, serta pencatatan riwayat perubahan otomatis (*Audit Trail*) menggunakan *Database Trigger*.

---

## Arsitektur Sistem

![Diagram Arsitektur Sistem Brazilian Mart](docs/arsitektur.png)

Aplikasi menerapkan pemisahan tiga lapisan utama:
1. **Client Layer (Browser):** Antarmuka pengguna berbasis HTML, CSS, dan Laravel Blade yang menyesuaikan navigasi dan fitur secara dinamis sesuai peran pengguna (`Admin`, `Operator`, dan `Pelanggan`).
2. **Application Layer (Laravel 13 — PHP 8.3+):** Menangani autentikasi, otorisasi RBAC, transaksi multi-tabel atomik (`DB::transaction` dengan `lockForUpdate`), enkripsi nomor telepon (`AES-256-CBC`), *caching* agregasi data besar, serta pengiriman variabel sesi `@current_user_id` ke lapisan basis data.
3. **Database Layer (MySQL 8.0 / MariaDB InnoDB — `brazilian_mart`):** Menyimpan 7 tabel relasional utama dengan integritas referensial ketat, *view* `v_customers_public`, *trigger* pencatatan `audit_logs`, serta *binary logging* untuk pemulihan bencana (*Point-in-Time Recovery*).

---

## Teknologi yang Digunakan

* **Backend Framework:** Laravel 13 (PHP 8.3)
* **Frontend Templating:** Laravel Blade & Custom CSS (Poppins UI)
* **Database Management System:** MySQL 8.0 / MariaDB (Storage Engine: InnoDB, Charset: `utf8mb4`)
* **Local Environment & DB Client:** Laragon & HeidiSQL
* **Performance & Load Testing:** Apache JMeter (Non-GUI Mode)

---

## Struktur Direktori Repositori

```text
Brazilian-Ecommers/
├── database/
│   ├── schema.sql            # DDL tabel, relasi FK, constraint, index, & view v_customers_public
│   ├── generate_data_script  # Script untuk generate data menggunakan Faker
│   └── triggers.sql          # Trigger AFTER INSERT/UPDATE/DELETE untuk audit_logs
├── docs/
│   └── arsitektur.png        # Diagram arsitektur sistem 3-tier
├── web/                      # Kode sumber utama aplikasi Laravel
│   ├── app/
│   │   ├── Http/Controllers/
│   │   └── Models/
│   ├── resources/views/      # Antarmuka Blade (Auth, Admin, Operator, Pelanggan)
│   ├── routes/web.php        # Definisi rute & proteksi middleware autentikasi
│   └── .env.example          # Template konfigurasi lingkungan aplikasi
└── README.md                 # Dokumentasi proyek & panduan instalasi
```

---

## Skema Basis Data (`brazilian_mart`)

| Objek Database | Jenis | Keterangan & Skala Data |
| :--- | :--- | :--- |
| **`customers`** | Tabel Master | Profil pelanggan wilayah Pulau Jawa (`customer_id` UUID, email unik, kota, provinsi, kode pos, serta `phone_encrypted` bertipe `VARBINARY(255)`). |
| **`app_users`** | Tabel Akun | Kredensial login (`username`, `password_hash` Bcrypt), penetapan `role` (`admin`, `operator`, `pelanggan`), dan status aktif (`is_active`). |
| **`products`** | Tabel Master | Katalog produk oleh-oleh (`makanan`, `minuman`, `pakaian_fashion`, `souvenir`), harga, stok, berat, dan dimensi pengiriman. |
| **`orders`** | Tabel Transaksi | Header pesanan pelanggan beserta status alur pengiriman (`created`, `approved`, `processing`, `shipped`, `delivered`, `canceled`). |
| **`order_items`** | Tabel Transaksi | Detail item per pesanan (**1.000.000+ baris**) dengan kunci komposit `(order_id, order_item_id)`, kuantitas, harga satuan, dan ongkos kirim. |
| **`order_payments`** | Tabel Transaksi | Rekaman pembayaran relasi 1:1 terhadap pesanan (`bank_transfer`, `e_wallet`, `credit_card`, `debit_card`, `voucher`). |
| **`audit_logs`** | Tabel Audit | Riwayat perubahan data (`INSERT`, `UPDATE`, `DELETE`) beserta `user_id` pelaku, `old_value`, dan `new_value` dalam format JSON. |
| **`v_customers_public`** | Database View | Tampilan publik data pelanggan yang menyembunyikan kolom sensitif `phone_encrypted` dari akses Operator. |

---

## Pembagian Hak Akses & Fitur per Role (RBAC)

| Modul / Fitur | Admin | Operator | Pelanggan |
| :--- | :---: | :---: | :---: |
| **Dashboard Statistik & Audit Log Terbaru** | Ya | Ya (Operasional) | — |
| **Kelola Produk (Tambah, Edit, Hapus, Stok)** | Ya | Ya | — |
| **Kelola Pelanggan & Dekripsi Telepon** | Ya | — | — |
| **Lihat Pelanggan via `v_customers_public` & Uji RBAC** | Ya | Ya | — |
| **Proses Pesanan & Ubah Status Pengiriman** | Ya | Ya | — |
| **Pencarian & Filter 1 Juta `order_items`** | Ya | Ya | — |
| **Laporan Penjualan per Bulan (Agregasi Omzet)** | **Ya (Eksklusif)** | — | — |
| **Katalog Oleh-Oleh, Keranjang & Checkout Atomik** | — | — | Ya |
| **Riwayat Pesanan Saya & Penonaktifan Akun** | — | — | Ya |

---

## Keamanan & Optimasi Performa

1. **Enkripsi & Hashing Kredensial:** Nomor telepon pelanggan dienkripsi menggunakan algoritma **AES-256-CBC** dengan kunci dari variabel lingkungan `PHONE_ENCRYPTION_KEY` sebelum disimpan ke kolom `VARBINARY`, sedangkan kata sandi di-hash menggunakan **Bcrypt**.
2. **Database View & Least Privilege:** Role Operator dibatasi membaca profil pelanggan melalui `v_customers_public` sehingga kolom `phone_encrypted` tidak terekspos. Koneksi aplikasi web juga mendukung akun database khusus `bm_webapp` tanpa hak destruktif (`DROP` / `ALTER`).
3. **Transaksi Multi-Tabel Atomik:** Proses *checkout* pelanggan membungkus pembuatan `orders`, `order_items`, `order_payments`, dan pengurangan `products.stock` di dalam `DB::transaction()` dengan *row-level locking* (`lockForUpdate()`) guna mencegah *race condition* dan stok minus.
4. **Soft-Deactivation & Re-Registrasi Akun:** Penutupan akun oleh pelanggan mengubah `is_active = 0` tanpa menghapus riwayat transaksi, dan memungkinkan pengguna mendaftar ulang menggunakan email/username yang sama dengan membuat baris akun baru.
5. **Audit Trail Berbasis Trigger:** Setiap perubahan pada tabel `products`, `orders`, dan `customers` otomatis dicatat oleh trigger MySQL ke tabel `audit_logs` dengan merekam ID pengguna aktif dari variabel sesi `@current_user_id`.
6. **Optimasi Query 1 Juta Baris:** Menggunakan *indexing* pada kolom pencarian/filter utama (`price`, `order_status`, `order_purchase_timestamp`), `simplePaginate()` untuk menghindari `COUNT(*)` berulang yang berat, serta `Cache::remember()` untuk statistik agregasi dashboard dan laporan bulanan.

---

## Panduan Instalasi & Menjalankan Proyek

### 1. Prasyarat Sistem
* **PHP** >= 8.3 (dengan ekstensi `pdo_mysql`, `openssl`, `mbstring`)
* **Composer**
* **MySQL 8.0** atau **MariaDB** (disarankan melalui **Laragon**)

### 2. Setup Basis Data
1. Nyalakan layanan **MySQL** di Laragon dan buka **HeidiSQL**.
2. Buat database baru bernama **`brazilian_mart`** dengan *collation* `utf8mb4_unicode_ci`.
3. Jalankan skrip **`database/schema.sql`** untuk membuat seluruh tabel, *constraint*, *index*, dan *view* `v_customers_public`.
4. Import dataset CSV (`customers`, `app_users`, `products`, `orders`, `order_items`, `order_payments`) ke masing-masing tabel.
5. Jalankan skrip **`database/triggers.sql`** untuk mengaktifkan seluruh *trigger* `audit_logs`.

### 3. Setup Aplikasi Web (Laravel)
1. Buka terminal dan masuk ke direktori `web`:
   ```bash
   cd Brazilian-Ecommers/web
   ```
2. Pasang dependensi PHP menggunakan Composer:
   ```bash
   composer install
   ```
3. Salin file konfigurasi `.env.example` menjadi `.env` dan buat *application key*:
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```
4. Buka file **`web/.env`** dan pastikan konfigurasi berikut sesuai dengan pengaturan MySQL lokal:
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=brazilian_mart
   DB_USERNAME=root
   DB_PASSWORD=

   SESSION_DRIVER=file
   CACHE_STORE=file
   PHONE_ENCRYPTION_KEY=BrazilianMartSecretKey2026!
   ```
5. Jalankan server pengembangan lokal Laravel:
   ```bash
   php artisan serve
   ```
6. Buka browser dan akses **`http://127.0.0.1:8000/login`**.

---

## Akun Pengujian Sistem

Gunakan akun sampel berikut untuk menguji alur kerja setiap peran:

| Peran (Role) | Username | Password | Halaman Awal Setelah Login |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin_bm_1` | `admin_bm_1123` | `/dashboard` (Dashboard Admin) |
| **Operator** | `operator_bm_1` | `operator_bm_1123` | `/dashboard` (Dashboard Operator) |
| **Pelanggan** | `ranggamaryat_1204` | `ranggamaryat_1204123` | `/katalog` (Katalog Oleh-Oleh) |

## Cara Menjalankan Aplikasi dengan Docker

### Persyaratan
- Docker Desktop sudah terinstal.
- Docker Desktop dalam kondisi berjalan (engine running).

### Langkah Menjalankan

1. Clone repository Brazilian-Ecommers.
2. Buka terminal pada folder utama proyek.
3. Jalankan perintah:   

```bash
docker compose up -d --build
```

4. Tunggu hingga container Laravel dan MySQL berjalan.

### Memeriksa Container

```bash
docker compose ps
```
### Memeriksa data
```bash
docker exec -it brazilian_mart_db mysql -u root -prootpassword brazilian_mart -e "SELECT user_id, username, role, LEFT(password_hash, 15) AS cek_hash FROM app_users LIMIT 10;"
```

### Mengakses Aplikasi

Buka browser dan kunjungi:

http://localhost:8000

### Menghentikan Aplikasi

```bash
docker compose down
```

**Catatan:** Jangan menggunakan `docker compose down -v` jika ingin mempertahankan data database Docker.
---

## Backup & Recovery

Dokumentasi implementasi backup dan recovery tersedia di:

[Dokumentasi Backup & Recovery](docs/backup-recovery.md)

Dokumentasi mencakup full database backup, pengarsipan binary log, simulasi strategi 3-2-1, pengujian Point-in-Time Recovery (PITR), serta evaluasi RPO dan RTO.
