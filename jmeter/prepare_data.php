<?php

$host = '127.0.0.1';
$db   = 'brazilian_mart';
$user = 'root';
$pass = '';

$pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8mb4", $user, $pass, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
]);

function uuidV4(): string {
    $data = random_bytes(16);
    $data[6] = chr(ord($data[6]) & 0x0f | 0x40);
    $data[8] = chr(ord($data[8]) & 0x3f | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($data), 4));
}

$pdo->beginTransaction();

// 1. Siapkan 50 Akun Pelanggan Uji -> users.csv
$userCsv = fopen(__DIR__ . '/users.csv', 'w');
fputcsv($userCsv, ['username', 'password']);

$hash = password_hash('jmeter123', PASSWORD_BCRYPT, ['cost' => 4]);
$stmtCust = $pdo->prepare("
    INSERT IGNORE INTO customers (customer_id, customer_name, customer_email, phone_encrypted, customer_zip_code_prefix, customer_city, customer_state)
    VALUES (?, ?, ?, UNHEX('0102030405060708'), '60111', 'Surabaya', 'Jawa Timur')
");
$stmtUser = $pdo->prepare("
    INSERT IGNORE INTO app_users (customer_id, username, password_hash, role, is_active)
    VALUES (?, ?, ?, 'pelanggan', 1)
");

for ($i = 1; $i <= 50; $i++) {
    $cid = uuidV4();
    $uname = "jmeter_user_{$i}";
    $email = "jmeter_user_{$i}@test.local";

    $stmtCust->execute([$cid, "JMeter Tester {$i}", $email]);
    $stmtUser->execute([$cid, $uname, $hash]);
    fputcsv($userCsv, [$uname, 'jmeter123']);
}
fclose($userCsv);

// 2. Siapkan 5 Produk Uji Stok 100.000 -> products.csv (aman dijalankan ulang)
$prodCsv = fopen(__DIR__ . '/products.csv', 'w');
fputcsv($prodCsv, ['product_id', 'product_name', 'category']);

$stmtCheckProd = $pdo->prepare("SELECT product_id FROM products WHERE product_name = ? LIMIT 1");
$stmtResetStock = $pdo->prepare("UPDATE products SET stock = 100000 WHERE product_id = ?");
$stmtInsertProd = $pdo->prepare("
    INSERT INTO products (product_id, product_name, product_category_name, price, stock, product_description_length, product_photos_qty, product_weight_g, product_length_cm, product_height_cm, product_width_cm)
    VALUES (?, ?, ?, 75000.00, 100000, 50, 1, 250, 15, 10, 10)
");

$categories = ['makanan', 'minuman', 'pakaian_fashion', 'souvenir'];
for ($p = 1; $p <= 5; $p++) {
    $pname = "JMeter Benchmark Item {$p}";
    $cat = $categories[$p % count($categories)];

    $stmtCheckProd->execute([$pname]);
    $existingId = $stmtCheckProd->fetchColumn();

    if ($existingId) {
        $pid = $existingId;
        $stmtResetStock->execute([$pid]);
    } else {
        $pid = uuidV4();
        $stmtInsertProd->execute([$pid, $pname, $cat]);
    }

    fputcsv($prodCsv, [$pid, $pname, $cat]);
}
fclose($prodCsv);

// 3. Siapkan 16 Variasi Filter Harga & Bulan -> filters.csv
$filterCsv = fopen(__DIR__ . '/filters.csv', 'w');
fputcsv($filterCsv, ['category', 'min_price', 'max_price', 'month']);
$filters = [
    ['makanan',         '10000',  '50000',  '2017-05'],
    ['minuman',         '20000',  '80000',  '2017-06'],
    ['pakaian_fashion', '50000',  '150000', '2017-07'],
    ['souvenir',        '15000',  '100000', '2017-08'],
    ['makanan',         '30000',  '120000', '2017-09'],
    ['minuman',         '10000',  '60000',  '2017-10'],
    ['pakaian_fashion', '80000',  '250000', '2017-11'],
    ['souvenir',        '25000',  '180000', '2017-12'],
    ['makanan',         '40000',  '200000', '2018-01'],
    ['minuman',         '15000',  '90000',  '2018-02'],
    ['pakaian_fashion', '60000',  '300000', '2018-03'],
    ['souvenir',        '20000',  '140000', '2018-04'],
    ['makanan',         '25000',  '110000', '2018-05'],
    ['minuman',         '30000',  '130000', '2018-06'],
    ['pakaian_fashion', '70000',  '220000', '2018-07'],
    ['souvenir',        '12000',  '95000',  '2018-08'],
];
foreach ($filters as $f) {
    fputcsv($filterCsv, $f);
}
fclose($filterCsv);

$pdo->commit();
echo "Sukses! users.csv (50 akun), products.csv (5 produk stok 100.000), dan filters.csv (16 variasi) siap dipakai.\n";