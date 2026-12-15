USE brazilian_mart;

-- =========================================================================
-- 1. VIEW UNTUK MENYEMBUNYIKAN KOLOM SENSITIF & RINGKASAN DATA
-- =========================================================================
-- View 1: Menyembunyikan kolom sensitif phone_encrypted pada tabel customers
CREATE OR REPLACE VIEW v_customers_public AS
SELECT
    customer_id,
    customer_name,
    customer_email,
    customer_zip_code_prefix,
    customer_city,
    customer_state,
    created_at
FROM customers;

-- View 2: Menampilkan ringkasan agregasi penjualan tanpa detail pribadi pelanggan
CREATE OR REPLACE VIEW v_sales_summary AS
SELECT
    DATE(o.order_purchase_timestamp) AS tanggal_transaksi,
    o.order_status,
    COUNT(DISTINCT o.order_id) AS total_pesanan,
    COALESCE(SUM(p.payment_value), 0) AS total_pendapatan
FROM orders o
LEFT JOIN order_payments p ON o.order_id = p.order_id
GROUP BY DATE(o.order_purchase_timestamp), o.order_status;

-- =========================================================================
-- 2. PEMBUATAN 3 ROLE RBAC (admin, operator, pelanggan)
-- =========================================================================
CREATE ROLE IF NOT EXISTS 'role_admin', 'role_operator', 'role_pelanggan';

-- =========================================================================
-- 3. MINIMAL 10 PENGATURAN AKSES (TERMASUK COLUMN-LEVEL & WITH GRANT OPTION)
-- =========================================================================
-- Role Admin (Aturan 1 - 8)
GRANT SELECT, INSERT, UPDATE, DELETE ON brazilian_mart.products TO 'role_admin';
GRANT SELECT, INSERT, UPDATE, DELETE ON brazilian_mart.orders TO 'role_admin';
GRANT SELECT, INSERT, UPDATE, DELETE ON brazilian_mart.order_items TO 'role_admin';
GRANT SELECT, INSERT, UPDATE, DELETE ON brazilian_mart.order_payments TO 'role_admin';
GRANT SELECT, INSERT, UPDATE, DELETE ON brazilian_mart.customers TO 'role_admin';
GRANT SELECT, INSERT, UPDATE ON brazilian_mart.app_users TO 'role_admin';
GRANT SELECT ON brazilian_mart.audit_logs TO 'role_admin';
GRANT SELECT ON brazilian_mart.v_customers_public TO 'role_admin' WITH GRANT OPTION; -- Aturan WITH GRANT OPTION

-- Role Operator (Aturan 9 - 15, termasuk Column-Level Privileges)
GRANT SELECT, INSERT, UPDATE ON brazilian_mart.products TO 'role_operator';
-- Column-level UPDATE pada orders: operator hanya boleh ubah status & tanggal pengiriman
GRANT SELECT, UPDATE (order_status, order_approved_at, order_delivered_carrier_date, order_delivered_customer_date)
    ON brazilian_mart.orders TO 'role_operator';
GRANT SELECT ON brazilian_mart.order_items TO 'role_operator';
GRANT SELECT ON brazilian_mart.order_payments TO 'role_operator';
-- Column-level SELECT pada customers: kolom phone_encrypted disembunyikan dari operator
GRANT SELECT (customer_id, customer_name, customer_email, customer_zip_code_prefix, customer_city, customer_state, created_at)
    ON brazilian_mart.customers TO 'role_operator';
GRANT SELECT ON brazilian_mart.v_customers_public TO 'role_operator';
GRANT SELECT ON brazilian_mart.v_sales_summary TO 'role_operator';

-- Role Pelanggan (Aturan 16 - 19, termasuk Column-Level Privileges)
-- Column-level SELECT pada products: hanya kolom katalog publik yang boleh dibaca
GRANT SELECT (product_id, product_name, product_category_name, price, stock, product_description_length, product_photos_qty)
    ON brazilian_mart.products TO 'role_pelanggan';
GRANT SELECT, INSERT ON brazilian_mart.orders TO 'role_pelanggan';
GRANT SELECT, INSERT ON brazilian_mart.order_items TO 'role_pelanggan';
GRANT SELECT, INSERT ON brazilian_mart.order_payments TO 'role_pelanggan';

-- =========================================================================
-- 4. PEMBUATAN USER UJI & GRANT ROLE KE USER
-- =========================================================================
CREATE USER IF NOT EXISTS 'bm_admin'@'localhost' IDENTIFIED BY 'AdminBm#2026!';
CREATE USER IF NOT EXISTS 'bm_operator'@'localhost' IDENTIFIED BY 'OperatorBm#2026!';
CREATE USER IF NOT EXISTS 'bm_pelanggan'@'localhost' IDENTIFIED BY 'PelangganBm#2026!';

GRANT 'role_admin' TO 'bm_admin'@'localhost';
GRANT 'role_operator' TO 'bm_operator'@'localhost';
GRANT 'role_pelanggan' TO 'bm_pelanggan'@'localhost';

-- Wajib di MySQL 8.x agar role otomatis aktif saat user login
SET DEFAULT ROLE ALL TO 'bm_admin'@'localhost', 'bm_operator'@'localhost', 'bm_pelanggan'@'localhost';

-- =========================================================================
-- 5. AKUN KHUSUS APLIKASI (PRINSIP LEAST PRIVILEGE - PENGGANTI ROOT)
-- =========================================================================
CREATE USER IF NOT EXISTS 'bm_app'@'127.0.0.1' IDENTIFIED BY 'AppLeastPriv#2026!';
CREATE USER IF NOT EXISTS 'bm_app'@'localhost' IDENTIFIED BY 'AppLeastPriv#2026!';

-- Hanya hak DML operasional yang dibutuhkan web Laravel (tanpa DROP, ALTER, CREATE, GRANT)
GRANT SELECT, INSERT, UPDATE, DELETE ON brazilian_mart.customers TO 'bm_app'@'127.0.0.1', 'bm_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON brazilian_mart.app_users TO 'bm_app'@'127.0.0.1', 'bm_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON brazilian_mart.products TO 'bm_app'@'127.0.0.1', 'bm_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON brazilian_mart.orders TO 'bm_app'@'127.0.0.1', 'bm_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON brazilian_mart.order_items TO 'bm_app'@'127.0.0.1', 'bm_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON brazilian_mart.order_payments TO 'bm_app'@'127.0.0.1', 'bm_app'@'localhost';
GRANT SELECT, INSERT ON brazilian_mart.audit_logs TO 'bm_app'@'127.0.0.1', 'bm_app'@'localhost';
GRANT SELECT ON brazilian_mart.v_customers_public TO 'bm_app'@'127.0.0.1', 'bm_app'@'localhost';
GRANT SELECT ON brazilian_mart.v_sales_summary TO 'bm_app'@'127.0.0.1', 'bm_app'@'localhost';

FLUSH PRIVILEGES;

-- Verifikasi daftar hak akses tiap role dan akun aplikasi
SHOW GRANTS FOR 'role_admin';
SHOW GRANTS FOR 'role_operator';
SHOW GRANTS FOR 'role_pelanggan';
SHOW GRANTS FOR 'bm_app'@'127.0.0.1';