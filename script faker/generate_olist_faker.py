"""
Generator data dummy Olist E-Commerce menggunakan Faker.

Target:
- customers   : 3.000 baris
- products    : 3.000 baris
- orders      : 5.000 baris
- order_items : 1.000.000 baris

File input yang dibutuhkan (letakkan satu folder dengan script):
- olist_customers_dataset.csv
- olist_order_items_dataset.csv
- olist_orders_dataset.csv
- olist_products_dataset.csv

Output dibuat di folder generated_data/.
Semua ID relasional dibuat konsisten agar bisa diimpor ke MySQL.
"""

import csv
import random
import uuid
from datetime import datetime, timedelta
from pathlib import Path

from faker import Faker

# ------------------------------------------------------------
# KONFIGURASI
# ------------------------------------------------------------

fake = Faker("pt_BR")  # Dataset Olist berasal dari Brasil
random.seed(42)
Faker.seed(42)

BASE_DIR = Path(__file__).resolve().parent
OUTPUT_DIR = BASE_DIR / "generated_data"

CUSTOMER_SOURCE = BASE_DIR / "olist_customers_dataset.csv"
ITEM_SOURCE = BASE_DIR / "olist_order_items_dataset.csv"
PRODUCT_SOURCE = BASE_DIR / "olist_products_dataset.csv"

JUMLAH_CUSTOMERS = 3_000
JUMLAH_PRODUCTS = 3_000
JUMLAH_ORDERS = 5_000
JUMLAH_ORDER_ITEMS = 1_000_000

BATCH_SIZE = 10_000
START_DATE = datetime(2017, 1, 1)
END_DATE = datetime(2018, 8, 31, 23, 59, 59)

CUSTOMER_FIELDS = [
    "customer_id",
    "customer_unique_id",
    "customer_zip_code_prefix",
    "customer_city",
    "customer_state",
]

PRODUCT_FIELDS = [
    "product_id",
    "product_category_name",
    "product_name_lenght",
    "product_description_lenght",
    "product_photos_qty",
    "product_weight_g",
    "product_length_cm",
    "product_height_cm",
    "product_width_cm",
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
    "seller_id",
    "shipping_limit_date",
    "price",
    "freight_value",
]


# ------------------------------------------------------------
# FUNGSI BANTU
# ------------------------------------------------------------

def new_id():
    """Menghasilkan ID 32 karakter seperti ID pada dataset Olist."""
    return uuid.uuid4().hex


def read_csv_rows(file_path):
    """Membaca CSV sumber dan mengembalikan daftar baris."""
    if not file_path.exists():
        raise FileNotFoundError(
            f"File tidak ditemukan: {file_path.name}\n"
            "Letakkan file CSV sumber satu folder dengan script ini."
        )

    with file_path.open("r", newline="", encoding="utf-8-sig") as file:
        return list(csv.DictReader(file))


def write_csv(file_name, fieldnames, rows):
    """Menulis data ke CSV dengan header sesuai dataset awal."""
    output_path = OUTPUT_DIR / file_name

    with output_path.open("w", newline="", encoding="utf-8") as file:
        writer = csv.DictWriter(file, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)

    print(f"[SELESAI] {file_name}")


def random_datetime(start, end):
    """Mengambil tanggal acak di antara start dan end."""
    seconds = int((end - start).total_seconds())
    return start + timedelta(seconds=random.randint(0, seconds))


def format_datetime(value):
    return value.strftime("%Y-%m-%d %H:%M:%S") if value else ""


def random_optional_date(base_date, min_days, max_days):
    return base_date + timedelta(
        days=random.randint(min_days, max_days),
        hours=random.randint(0, 23),
        minutes=random.randint(0, 59),
    )


# ------------------------------------------------------------
# 1. GENERATE CUSTOMERS
# ------------------------------------------------------------

def generate_customers():
    print("\n[1/4] Membuat data customers...")

    rows = []
    customer_ids = []

    for _ in range(JUMLAH_CUSTOMERS):
        customer_id = new_id()
        customer_ids.append(customer_id)

        rows.append({
            "customer_id": customer_id,
            "customer_unique_id": new_id(),
            "customer_zip_code_prefix": random.randint(1000, 99999),
            "customer_city": fake.city().lower(),
            "customer_state": fake.estado_sigla(),
        })

    write_csv("olist_customers_dataset.csv", CUSTOMER_FIELDS, rows)
    return customer_ids


# ------------------------------------------------------------
# 2. GENERATE PRODUCTS
# ------------------------------------------------------------

def generate_products(source_products):
    print("\n[2/4] Membuat data products...")

    categories = [
        row["product_category_name"]
        for row in source_products
        if row.get("product_category_name")
    ]

    # Ambil batas nilai dari dataset asli agar angka tetap masuk akal.
    numeric_columns = [
        "product_name_lenght",
        "product_description_lenght",
        "product_photos_qty",
        "product_weight_g",
        "product_length_cm",
        "product_height_cm",
        "product_width_cm",
    ]

    numeric_ranges = {}
    for column in numeric_columns:
        values = []
        for row in source_products:
            try:
                if row.get(column) not in ("", None):
                    values.append(int(float(row[column])))
            except ValueError:
                pass

        numeric_ranges[column] = (
            (min(values), max(values)) if values else (1, 100)
        )

    rows = []
    product_ids = []

    for _ in range(JUMLAH_PRODUCTS):
        product_id = new_id()
        product_ids.append(product_id)

        product = {"product_id": product_id}
        product["product_category_name"] = (
            random.choice(categories) if categories else "outros"
        )

        for column in numeric_columns:
            low, high = numeric_ranges[column]
            product[column] = random.randint(low, high)

        rows.append(product)

    write_csv("olist_products_dataset.csv", PRODUCT_FIELDS, rows)
    return product_ids


# ------------------------------------------------------------
# 3. GENERATE ORDERS
# ------------------------------------------------------------

def generate_orders(customer_ids):
    print("\n[3/4] Membuat data orders...")

    statuses = [
        "delivered",
        "shipped",
        "canceled",
        "unavailable",
        "invoiced",
        "processing",
        "approved",
    ]

    rows = []
    order_ids = []

    for _ in range(JUMLAH_ORDERS):
        order_id = new_id()
        order_ids.append(order_id)

        purchase = random_datetime(START_DATE, END_DATE)
        status = random.choices(
            statuses,
            weights=[75, 8, 5, 2, 4, 4, 2],
            k=1,
        )[0]

        approved = random_optional_date(purchase, 0, 2)
        carrier = None
        delivered = None

        if status == "delivered":
            carrier = random_optional_date(approved, 1, 5)
            delivered = random_optional_date(carrier, 1, 15)
        elif status == "shipped":
            carrier = random_optional_date(approved, 1, 5)

        estimated = random_optional_date(purchase, 5, 30)

        rows.append({
            "order_id": order_id,
            "customer_id": random.choice(customer_ids),
            "order_status": status,
            "order_purchase_timestamp": format_datetime(purchase),
            "order_approved_at": format_datetime(approved),
            "order_delivered_carrier_date": format_datetime(carrier),
            "order_delivered_customer_date": format_datetime(delivered),
            "order_estimated_delivery_date": format_datetime(estimated),
        })

    write_csv("olist_orders_dataset.csv", ORDER_FIELDS, rows)
    return order_ids


# ------------------------------------------------------------
# 4. GENERATE ORDER ITEMS
# ------------------------------------------------------------

def generate_order_items(order_ids, product_ids, source_items):
    print("\n[4/4] Membuat 1.000.000 data order_items...")

    # Seller ID diambil dari dataset awal karena file master seller
    # tidak termasuk dalam empat file yang diberikan.
    seller_ids = list({
        row["seller_id"]
        for row in source_items
        if row.get("seller_id")
    })

    if not seller_ids:
        raise ValueError("Tidak ditemukan seller_id pada dataset order_items awal.")

    # Harga dan ongkir mengikuti rentang data awal.
    prices = []
    freight_values = []

    for row in source_items:
        try:
            prices.append(float(row["price"]))
            freight_values.append(float(row["freight_value"]))
        except (ValueError, KeyError):
            continue

    min_price, max_price = min(prices), max(prices)
    min_freight, max_freight = min(freight_values), max(freight_values)

    # Tepat 200 item untuk setiap order agar total tepat 1 juta.
    items_per_order = JUMLAH_ORDER_ITEMS // JUMLAH_ORDERS
    if items_per_order * JUMLAH_ORDERS != JUMLAH_ORDER_ITEMS:
        raise ValueError(
            "Jumlah order_items harus bisa dibagi rata dengan jumlah orders."
        )

    output_path = OUTPUT_DIR / "olist_order_items_dataset.csv"
    total_written = 0

    with output_path.open("w", newline="", encoding="utf-8") as file:
        writer = csv.DictWriter(file, fieldnames=ITEM_FIELDS)
        writer.writeheader()

        batch = []

        for order_number, order_id in enumerate(order_ids, start=1):
            for item_number in range(1, items_per_order + 1):
                price = round(random.uniform(min_price, max_price), 2)
                freight = round(
                    random.uniform(min_freight, max_freight), 2
                )

                shipping_limit = random_datetime(
                    START_DATE,
                    END_DATE,
                ) + timedelta(days=random.randint(1, 7))

                batch.append({
                    "order_id": order_id,
                    "order_item_id": item_number,
                    "product_id": random.choice(product_ids),
                    "seller_id": random.choice(seller_ids),
                    "shipping_limit_date": format_datetime(shipping_limit),
                    "price": price,
                    "freight_value": freight,
                })

                if len(batch) >= BATCH_SIZE:
                    writer.writerows(batch)
                    total_written += len(batch)
                    batch.clear()

            if order_number % 250 == 0:
                print(
                    f"  Progress: {order_number:,}/{JUMLAH_ORDERS:,} "
                    f"orders diproses"
                )

        if batch:
            writer.writerows(batch)
            total_written += len(batch)

    print(f"[SELESAI] olist_order_items_dataset.csv ({total_written:,} baris)")


# ------------------------------------------------------------
# PROGRAM UTAMA
# ------------------------------------------------------------

def main():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    print("=" * 58)
    print("       OLIST E-COMMERCE - FAKER DATA GENERATOR")
    print("=" * 58)

    # Dataset asli hanya digunakan sebagai referensi kategori,
    # rentang angka, dan daftar seller.
    source_products = read_csv_rows(PRODUCT_SOURCE)
    source_items = read_csv_rows(ITEM_SOURCE)

    customer_ids = generate_customers()
    product_ids = generate_products(source_products)
    order_ids = generate_orders(customer_ids)

    generate_order_items(
        order_ids,
        product_ids,
        source_items,
    )

    print("\n" + "=" * 58)
    print("                 GENERATE SELESAI")
    print("=" * 58)
    print(f"Customers   : {JUMLAH_CUSTOMERS:,}")
    print(f"Products    : {JUMLAH_PRODUCTS:,}")
    print(f"Orders      : {JUMLAH_ORDERS:,}")
    print(f"Order Items : {JUMLAH_ORDER_ITEMS:,}")
    print(f"Lokasi file : {OUTPUT_DIR}")
    print("=" * 58)


if __name__ == "__main__":
    main()
