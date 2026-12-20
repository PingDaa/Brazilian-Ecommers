import csv
import hashlib
import random
import time
import uuid
from datetime import datetime, timedelta
from pathlib import Path
import bcrypt

from faker import Faker

# ==============================================================================
# 1. KONFIGURASI GLOBAL & KONSTANTA
# ==============================================================================

fake = Faker("id_ID")
random.seed(42)
Faker.seed(42)

BASE_DIR = Path(__file__).resolve().parent
OUTPUT_DIR = BASE_DIR / "generated_data"

# Target jumlah baris (memenuhi syarat minimal 1 juta, 5.000, dan 3.000)
JUMLAH_CUSTOMERS = 25_000
JUMLAH_ADMIN = 2
JUMLAH_OPERATOR = 8
JUMLAH_PRODUCTS = 3_500
JUMLAH_ORDERS = 250_000
JUMLAH_ORDER_ITEMS = 1_000_000
JUMLAH_AUDIT_LOGS = 50_000

BATCH_SIZE = 25_000
NULL_TOKEN = r"\N"

STORE_LAUNCH_DATE = datetime(2025, 1, 1, 8, 0, 0)
END_DATE = datetime(2026, 12, 13, 15, 0, 0)

# Cakupan pengiriman: 6 Provinsi Pulau Jawa & tarif ongkir standar (Rp)
JAVA_REGIONS = {
    "Jawa Timur": {
        "freight_base": 12000.00,
        "cities": [
            ("Surabaya", "60231"),
            ("Sidoarjo", "61256"),
            ("Gresik", "61111"),
            ("Malang", "65141"),
            ("Mojokerto", "61312"),
            ("Kediri", "64111"),
        ],
    },
    "DKI Jakarta": {
        "freight_base": 24000.00,
        "cities": [
            ("Jakarta Selatan", "12190"),
            ("Jakarta Pusat", "10110"),
            ("Jakarta Barat", "11470"),
            ("Jakarta Timur", "13220"),
            ("Jakarta Utara", "14240"),
        ],
    },
    "Jawa Barat": {
        "freight_base": 22000.00,
        "cities": [
            ("Bandung", "40115"),
            ("Bekasi", "17141"),
            ("Bogor", "16129"),
            ("Depok", "16424"),
            ("Cimahi", "40511"),
        ],
    },
    "Jawa Tengah": {
        "freight_base": 18000.00,
        "cities": [
            ("Semarang", "50132"),
            ("Surakarta", "57126"),
            ("Magelang", "56117"),
            ("Pekalongan", "51111"),
            ("Tegal", "52111"),
        ],
    },
    "DI Yogyakarta": {
        "freight_base": 18000.00,
        "cities": [
            ("Yogyakarta", "55223"),
            ("Sleman", "55281"),
            ("Bantul", "55711"),
            ("Kulon Progo", "55611"),
        ],
    },
    "Banten": {
        "freight_base": 24000.00,
        "cities": [
            ("Tangerang", "15111"),
            ("Tangerang Selatan", "15310"),
            ("Serang", "42118"),
            ("Cilegon", "42411"),
        ],
    },
}

# Katalog dasar oleh-oleh khas Brazil (4 ENUM: makanan, minuman, pakaian_fashion, souvenir)
BRAZIL_PRODUCT_TEMPLATES = [
    ("Kopi Arabika Minas Gerais", "minuman", 85000, 145000, 250),
    ("Mate Chimarrao Rio Grande", "minuman", 110000, 155000, 500),
    ("Guarana Antarctica Kaleng Pack", "minuman", 75000, 120000, 1200),
    ("Sirup Acai Concentrado Para", "minuman", 95000, 160000, 650),
    ("Cokelat Brigadeiro Gourmet Box", "makanan", 95000, 165000, 320),
    ("Kacang Brazil Panggang Amazonia", "makanan", 90000, 150000, 300),
    ("Pao de Queijo Premix Pack", "makanan", 65000, 110000, 400),
    ("Pacoca Kacang Tumbuk Tradisional", "makanan", 55000, 95000, 280),
    ("Sandal Havaianas Brasil Top", "pakaian_fashion", 175000, 245000, 450),
    ("Jersey Tim Brasil Samba Heritage", "pakaian_fashion", 240000, 350000, 300),
    ("Topi Bucket Selecao Edition", "pakaian_fashion", 120000, 180000, 180),
    ("Tas Kanvas Copacabana Tote", "pakaian_fashion", 135000, 195000, 320),
    ("Kerajinan Berimbau Mini Bahia", "souvenir", 180000, 260000, 600),
    ("Gelas Cuia & Bomba Kayu Brazil", "souvenir", 145000, 210000, 380),
    ("Gantungan Kunci Cristo Redentor", "souvenir", 45000, 85000, 80),
    ("Magnet Kulkas Copacabana & Pao de Acucar", "souvenir", 40000, 75000, 70),
]

PRODUCT_VARIANTS = [
    "Original", "Premium", "Limited Edition", "Gift Box", "Family Pack",
    "Classic", "Special Reserve", "Travel Size", "Deluxe", "Artisan Series",
    "Gold Label", "Collector Pack", "Mini Pack", "Signature", "Heritage"
]

# Header kolom persis sesuai ERD terbaru
CUSTOMER_FIELDS = [
    "customer_id",
    "customer_name",
    "customer_email",
    "phone_encrypted",
    "customer_zip_code_prefix",
    "customer_city",
    "customer_state",
    "created_at",
]

APP_USER_FIELDS = [
    "user_id",
    "customer_id",
    "username",
    "password_hash",
    "role",
    "is_active",
    "created_at",
]

PRODUCT_FIELDS = [
    "product_id",
    "product_name",
    "product_category_name",
    "price",
    "stock",
    "product_description_length",
    "product_photos_qty",
    "product_weight_g",
    "product_length_cm",
    "product_height_cm",
    "product_width_cm",
    "created_at",
]

ORDER_FIELDS = [
    "order_id",
    "customer_id",
    "order_status",
    "order_purchase_timestamp",
    "order_approved_at",
    "order_delivered_carrier_date",
    "order_delivered_customer_date",
    "order_estimated_delivery_date",
]

ITEM_FIELDS = [
    "order_id",
    "order_item_id",
    "product_id",
    "quantity",
    "shipping_limit_date",
    "price",
    "freight_value",
]

PAYMENT_FIELDS = [
    "payment_id",
    "order_id",
    "payment_type",
    "payment_value",
]

AUDIT_LOG_FIELDS = [
    "log_id",
    "user_id",
    "table_name",
    "record_id",
    "action_type",
    "old_value",
    "new_value",
    "changed_at",
]


# ==============================================================================
# 2. FUNGSI BANTU
# ==============================================================================

def new_uuid() -> str:
    return str(uuid.uuid4())


def fake_aes_hex(plain_phone: str) -> str:
    """Ciphertext hex 64-karakter untuk kolom VARBINARY(255) via UNHEX() di MySQL."""
    return hashlib.sha256(f"BM_KEY_2026:{plain_phone}".encode("utf-8")).hexdigest().upper()


def real_bcrypt_hash(plain_password: str) -> str:
    salt = bcrypt.gensalt(rounds=4)
    return bcrypt.hashpw(plain_password.encode('utf-8'), salt).decode('utf-8')


def random_datetime(start: datetime, end: datetime) -> datetime:
    seconds = max(1, int((end - start).total_seconds()))
    return start + timedelta(seconds=random.randint(0, seconds))


def format_datetime(value) -> str:
    return value.strftime("%Y-%m-%d %H:%M:%S") if value else NULL_TOKEN


def write_csv(file_name: str, fieldnames: list, rows: list):
    output_path = OUTPUT_DIR / file_name
    with output_path.open("w", newline="", encoding="utf-8") as file:
        writer = csv.DictWriter(file, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)
    print(f"[SELESAI] {file_name:<22} -> {len(rows):>10,} baris")


# ==============================================================================
# 3. TAHAP GENERATE PER TABEL (URUTAN TOP-DOWN SESUAI FOREIGN KEY)
# ==============================================================================

def generate_customers_and_users():
    print("\n[1/7 & 2/7] Membuat data customers (25.000) & app_users (25.010)...")
    customers_rows = []
    app_users_rows = []

    customer_meta = []       # (customer_id, state, created_at)
    staff_user_ids = []      # user_id admin & operator
    inactive_user_ids = []   # user_id akun nonaktif (soft delete)

    provinces = list(JAVA_REGIONS.keys())
    user_seq = 1

    # A. Akun Admin (customer_id = NULL)
    for i in range(1, JUMLAH_ADMIN + 1):
        uname = f"admin_bm_{i}"
        app_users_rows.append({
            "user_id": user_seq,
            "customer_id": NULL_TOKEN,
            "username": username,
            "password_hash": real_bcrypt_hash(f"{username}123"),
            "role": "admin",
            "is_active": 1,
            "created_at": format_datetime(STORE_LAUNCH_DATE),
        })
        staff_user_ids.append(user_seq)
        user_seq += 1

    # B. Akun Operator (customer_id = NULL)
    for i in range(1, JUMLAH_OPERATOR + 1):
        uname = f"operator_bm_{i}"
        app_users_rows.append({
            "user_id": user_seq,
            "customer_id": NULL_TOKEN,
            "username": username,
            "password_hash": real_bcrypt_hash(f"{username}123"),
            "role": "operator",
            "is_active": 1,
            "created_at": format_datetime(STORE_LAUNCH_DATE + timedelta(days=i)),
        })
        staff_user_ids.append(user_seq)
        user_seq += 1

    # C. Pelanggan + Akun Pelanggan (Relasi 1-to-1)
    for idx in range(1, JUMLAH_CUSTOMERS + 1):
        cid = new_uuid()
        cname = fake.name()
        slug = "".join(ch.lower() for ch in cname if ch.isalnum())[:12] or "user"
        base_uname = f"{slug}_{idx}"
        base_email = f"{slug}.{idx}@mail.id"

        state = random.choice(provinces)
        city, zip_code = random.choice(JAVA_REGIONS[state]["cities"])
        phone_plain = f"08{random.randint(11, 99)}{random.randint(10000000, 99999999)}"
        created_at = random_datetime(STORE_LAUNCH_DATE, END_DATE - timedelta(days=5))
        created_str = format_datetime(created_at)

        # 2% akun disimulasikan nonaktif (soft delete) dengan arsip identitas unik
        is_active = 0 if random.random() < 0.02 else 1
        if is_active == 0:
            final_uname = f"{base_uname}_inactive_USR-{user_seq}"
            final_email = f"{base_email}.inactive_{cid}"
            inactive_user_ids.append(user_seq)
        else:
            final_uname = base_uname
            final_email = base_email

        customers_rows.append({
            "customer_id": cid,
            "customer_name": cname,
            "customer_email": final_email,
            "phone_encrypted": fake_aes_hex(phone_plain),
            "customer_zip_code_prefix": zip_code,
            "customer_city": city,
            "customer_state": state,
            "created_at": created_str,
        })

        app_users_rows.append({
            "user_id": user_seq,
            "customer_id": cid,
            "username": username,
            "password_hash": real_bcrypt_hash(f"{username}123"),
            "role": "pelanggan",
            "is_active": is_active,
            "created_at": created_str,
        })

        customer_meta.append((cid, state, created_at))
        user_seq += 1

    write_csv("customers.csv", CUSTOMER_FIELDS, customers_rows)
    write_csv("app_users.csv", APP_USER_FIELDS, app_users_rows)
    return customer_meta, staff_user_ids, inactive_user_ids


def generate_products():
    print("\n[3/7] Membuat data products (3.500 baris)...")
    rows = []
    product_catalog = []  # (product_id, unit_price, product_name, stock)

    for idx in range(1, JUMLAH_PRODUCTS + 1):
        pid = new_uuid()
        base_name, category, min_p, max_p, base_w = random.choice(BRAZIL_PRODUCT_TEMPLATES)
        variant = random.choice(PRODUCT_VARIANTS)
        full_name = f"{base_name} - {variant} #{idx:04d}"

        unit_price = round(random.randint(min_p // 5000, max_p // 5000) * 5000, 2)
        stock = 0 if random.random() < 0.04 else random.randint(5, 250)
        created_at = random_datetime(STORE_LAUNCH_DATE, STORE_LAUNCH_DATE + timedelta(days=90))

        rows.append({
            "product_id": pid,
            "product_name": full_name,
            "product_category_name": category,
            "price": f"{unit_price:.2f}",
            "stock": stock,
            "product_description_length": random.randint(120, 1200),
            "product_photos_qty": random.randint(1, 6),
            "product_weight_g": max(50, base_w + random.randint(-30, 150)),
            "product_length_cm": random.randint(10, 45),
            "product_height_cm": random.randint(5, 35),
            "product_width_cm": random.randint(10, 40),
            "created_at": format_datetime(created_at),
        })
        product_catalog.append((pid, unit_price, full_name, stock))

    write_csv("products.csv", PRODUCT_FIELDS, rows)
    return product_catalog


def generate_orders(customer_meta):
    print("\n[4/7] Membuat data orders (250.000 baris)...")
    statuses = ["delivered", "shipped", "processing", "approved", "created", "canceled"]
    weights = [76, 8, 5, 5, 2, 4]

    rows = []
    order_meta = []  # (order_id, status, purchase_dt, state)

    for _ in range(JUMLAH_ORDERS):
        oid = new_uuid()
        cid, state, cust_created_at = random.choice(customer_meta)

        earliest_order = min(cust_created_at + timedelta(minutes=5), END_DATE - timedelta(hours=1))
        purchase_dt = random_datetime(earliest_order, END_DATE)
        status = random.choices(statuses, weights=weights, k=1)[0]

        approved_dt = None
        carrier_dt = None
        delivered_dt = None

        if status in ("approved", "processing", "shipped", "delivered"):
            approved_dt = purchase_dt + timedelta(minutes=random.randint(5, 180))
        if status in ("shipped", "delivered"):
            carrier_dt = approved_dt + timedelta(hours=random.randint(4, 36))
        if status == "delivered":
            delivered_dt = carrier_dt + timedelta(days=random.randint(1, 5), hours=random.randint(1, 12))

        estimated_dt = purchase_dt + timedelta(days=random.randint(3, 7))

        rows.append({
            "order_id": oid,
            "customer_id": cid,
            "order_status": status,
            "order_purchase_timestamp": format_datetime(purchase_dt),
            "order_approved_at": format_datetime(approved_dt),
            "order_delivered_carrier_date": format_datetime(carrier_dt),
            "order_delivered_customer_date": format_datetime(delivered_dt),
            "order_estimated_delivery_date": format_datetime(estimated_dt),
        })
        order_meta.append((oid, status, purchase_dt, state))

    write_csv("orders.csv", ORDER_FIELDS, rows)
    return order_meta


def generate_order_items_and_payments(order_meta, product_catalog):
    print("\n[5/7 & 6/7] Membuat 1.000.000 order_items dan 250.000 order_payments...")

    # Pasangan simetris (jumlah selalu 8) -> rata-rata tepat 4 item/order = 1.000.000 baris
    item_counts = []
    for _ in range(JUMLAH_ORDERS // 2):
        k = random.choice([2, 3, 4, 4, 5, 6])
        item_counts.extend([k, 8 - k])
    if len(item_counts) < JUMLAH_ORDERS:
        item_counts.append(4)
    random.shuffle(item_counts)

    items_path = OUTPUT_DIR / "order_items.csv"
    payments_path = OUTPUT_DIR / "order_payments.csv"

    payment_types = ["bank_transfer", "e_wallet", "credit_card", "debit_card", "voucher"]
    payment_weights = [35, 32, 20, 10, 3]

    total_items_written = 0
    total_payments_written = 0

    with items_path.open("w", newline="", encoding="utf-8") as f_items, \
         payments_path.open("w", newline="", encoding="utf-8") as f_pay:

        item_writer = csv.DictWriter(f_items, fieldnames=ITEM_FIELDS)
        pay_writer = csv.DictWriter(f_pay, fieldnames=PAYMENT_FIELDS)
        item_writer.writeheader()
        pay_writer.writeheader()

        item_batch = []
        pay_batch = []

        for idx, (oid, _, purchase_dt, state) in enumerate(order_meta):
            num_items = item_counts[idx]
            chosen_products = random.sample(product_catalog, k=num_items)
            base_freight = JAVA_REGIONS[state]["freight_base"]

            order_grand_total = 0.0

            for seq, (pid, unit_price, _, _) in enumerate(chosen_products, start=1):
                qty = random.choices([1, 2, 3], weights=[70, 22, 8], k=1)[0]
                line_price = round(unit_price * qty, 2)
                freight_val = base_freight if seq == 1 else round(random.choice([0.0, 2000.0, 4000.0]), 2)
                shipping_limit = purchase_dt + timedelta(days=random.randint(1, 3))

                order_grand_total += (line_price + freight_val)

                item_batch.append({
                    "order_id": oid,
                    "order_item_id": seq,
                    "product_id": pid,
                    "quantity": qty,
                    "shipping_limit_date": format_datetime(shipping_limit),
                    "price": f"{line_price:.2f}",
                    "freight_value": f"{freight_val:.2f}",
                })

            pay_batch.append({
                "payment_id": new_uuid(),
                "order_id": oid,
                "payment_type": random.choices(payment_types, weights=payment_weights, k=1)[0],
                "payment_value": f"{order_grand_total:.2f}",
            })

            if len(item_batch) >= BATCH_SIZE:
                item_writer.writerows(item_batch)
                total_items_written += len(item_batch)
                item_batch.clear()

            if len(pay_batch) >= BATCH_SIZE:
                pay_writer.writerows(pay_batch)
                total_payments_written += len(pay_batch)
                pay_batch.clear()

            if (idx + 1) % 50_000 == 0:
                print(f"  Progress: {idx + 1:>7,}/{JUMLAH_ORDERS:,} orders | {total_items_written + len(item_batch):>10,} items")

        if item_batch:
            item_writer.writerows(item_batch)
            total_items_written += len(item_batch)
        if pay_batch:
            pay_writer.writerows(pay_batch)
            total_payments_written += len(pay_batch)

    print(f"[SELESAI] {'order_items.csv':<22} -> {total_items_written:>10,} baris")
    print(f"[SELESAI] {'order_payments.csv':<22} -> {total_payments_written:>10,} baris")

 
def generate_audit_logs(staff_user_ids, inactive_user_ids, product_catalog, order_meta):
    print("\n[7/7] Membuat data audit_logs (50.000 baris)...")
    rows = []

    for log_seq in range(1, JUMLAH_AUDIT_LOGS + 1):
        scenario = random.choices(
            ["order_status_update", "product_stock_update", "product_insert", "user_soft_delete"],
            weights=[65, 25, 5, 5],
            k=1,
        )[0]

        if scenario == "order_status_update":
            oid, final_status, purchase_dt, _ = random.choice(order_meta)
            old_st, new_st = random.choice([
                ("approved", "processing"),
                ("processing", "shipped"),
                ("shipped", "delivered"),
            ])
            changed_at = min(END_DATE, purchase_dt + timedelta(hours=random.randint(2, 72)))
            rows.append({
                "log_id": log_seq,
                "user_id": random.choice(staff_user_ids),
                "table_name": "orders",
                "record_id": oid,
                "action_type": "UPDATE",
                "old_value": f"order_status: {old_st}",
                "new_value": f"order_status: {new_st} (final: {final_status})",
                "changed_at": format_datetime(changed_at),
            })

        elif scenario == "product_stock_update":
            pid, unit_price, _, cur_stock = random.choice(product_catalog)
            old_stock = cur_stock + random.randint(5, 40)
            rows.append({
                "log_id": log_seq,
                "user_id": random.choice(staff_user_ids),
                "table_name": "products",
                "record_id": pid,
                "action_type": "UPDATE",
                "old_value": f"stock: {old_stock}, price: {unit_price:.2f}",
                "new_value": f"stock: {cur_stock}, price: {unit_price:.2f}",
                "changed_at": format_datetime(random_datetime(STORE_LAUNCH_DATE, END_DATE)),
            })

        elif scenario == "product_insert":
            pid, unit_price, pname, _ = random.choice(product_catalog)
            rows.append({
                "log_id": log_seq,
                "user_id": staff_user_ids[0],
                "table_name": "products",
                "record_id": pid,
                "action_type": "INSERT",
                "old_value": NULL_TOKEN,
                "new_value": f"{pname} | price: {unit_price:.2f}",
                "changed_at": format_datetime(random_datetime(STORE_LAUNCH_DATE, STORE_LAUNCH_DATE + timedelta(days=90))),
            })

        else:
            target_uid = random.choice(inactive_user_ids)
            rows.append({
                "log_id": log_seq,
                "user_id": random.choice([staff_user_ids[0], target_uid]),
                "table_name": "app_users",
                "record_id": str(target_uid),
                "action_type": "UPDATE",
                "old_value": "is_active: 1",
                "new_value": "is_active: 0",
                "changed_at": format_datetime(random_datetime(STORE_LAUNCH_DATE + timedelta(days=30), END_DATE)),
            })

    write_csv("audit_logs.csv", AUDIT_LOG_FIELDS, rows)


# ==============================================================================
# 4. EKSEKUSI UTAMA (MAIN)
# ==============================================================================

def main():
    start_time = time.time()
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    print("=" * 68)
    print("   BRAZILIAN MART (PULAU JAWA) - FAKER DATA GENERATOR (ALL-IN-ONE)")
    print("=" * 68)

    # 1. Generate Customer dan Users
    start = time.time()
    customer_meta, staff_user_ids, inactive_user_ids = generate_customers_and_users()
    elapsed = time.time() - start
    print(f"[SELESAI] Tabel Customers dan Users : {elapsed:.2f} detik")

    # 2. Generate Products
    start = time.time()
    product_catalog = generate_products()
    elapsed = time.time() - start
    print(f"[SELESAI] Tabel Products            : {elapsed:.2f} detik")

    # 3. Generate Orders
    start = time.time()
    order_meta = generate_orders(customer_meta)
    elapsed = time.time() - start
    print(f"[SELESAI] Tabel Orders              : {elapsed:.2f} detik")

    # 4. Generate Order Items dan Payments
    start = time.time()
    generate_order_items_and_payments(order_meta, product_catalog)
    elapsed = time.time() - start
    print(f"[SELESAI] Tabel Order Items & Payments: {elapsed:.2f} detik")

    # 5. Generate Audit Logs
    start = time.time()
    generate_audit_logs(staff_user_ids, inactive_user_ids, product_catalog, order_meta)
    elapsed = time.time() - start
    print(f"[SELESAI] Tabel Audit Logs           : {elapsed:.2f} detik")

    # Total waktu keseluruhan
    total_elapsed = time.time() - start_time

    print("\n" + "=" * 68)
    print(f"   TOTAL WAKTU EKSEKUSI: {total_elapsed:.2f} DETIK")
    print(f"   FOLDER OUTPUT: {OUTPUT_DIR}")
    print("=" * 68)


if __name__ == "__main__":
    main()
