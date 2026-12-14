<?php
// Otomatis membaca konfigurasi database dari web/.env
$envPath = __DIR__ . '/../web/.env';
$env = [];
if (file_exists($envPath)) {
    foreach (file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
        if (str_starts_with(trim($line), '#') || !str_contains($line, '=')) continue;
        [$k, $v] = explode('=', $line, 2);
        $env[trim($k)] = trim($v, " \t\n\r\0\x0B\"'");
    }
}

$host = $env['DB_HOST'] ?? '127.0.0.1';
$port = $env['DB_PORT'] ?? '3306';
$db   = $env['DB_DATABASE'] ?? 'brazilian_mart';
$user = $env['DB_USERNAME'] ?? 'root';
$pass = $env['DB_PASSWORD'] ?? '';

$pdo = new PDO("mysql:host=$host;port=$port;dbname=$db;charset=utf8mb4", $user, $pass, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
]);

// Pastikan session variable user_id tersedia jika trigger audit_logs aktif
$adminId = $pdo->query("SELECT user_id FROM app_users WHERE role = 'admin' LIMIT 1")->fetchColumn() ?: 1;
$pdo->exec("SET @current_user_id = " . (int)$adminId);

// 1. Siapkan 50 pelanggan uji + users.csv
$passwordHash = password_hash('password123', PASSWORD_BCRYPT);
$usersCsv = fopen(__DIR__ . '/users.csv', 'w');
fputcsv($usersCsv, ['username', 'password']);

$stmtCust = $pdo->prepare("
    INSERT INTO customers (customer_id, customer_name, customer_email, phone_encrypted, customer_zip_code_prefix, customer_city, customer_state)
    VALUES (:cid, :cname, :cemail, :phone, '60111', 'Surabaya', 'Jawa Timur')
    ON DUPLICATE KEY UPDATE customer_name = VALUES(customer_name)
");
$stmtUser = $pdo->prepare("
    INSERT INTO app_users (customer_id, username, password_hash, role, is_active)
    VALUES (:cid, :uname, :phash, 'pelanggan', 1)
    ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), is_active = 1
");

for ($i = 1; $i <= 50; $i++) {
    $cid = sprintf('00000000-0000-0000-0000-%012d', $i);
    $uname = "jmeter_user_$i";
    $cemail = "jmeter_user_$i@test.local";

    $stmtCust->execute([
        ':cid'    => $cid,
        ':cname'  => "JMeter User $i",
        ':cemail' => $cemail,
        ':phone'  => "enc_08120000$i"
    ]);
    $stmtUser->execute([
        ':cid'   => $cid,
        ':uname' => $uname,
        ':phash' => $passwordHash
    ]);
    fputcsv($usersCsv, [$uname, 'password123']);
}
fclose($usersCsv);

// 2. Siapkan 5 produk uji (stok 100.000) + products.csv
$productsCsv = fopen(__DIR__ . '/products.csv', 'w');
fputcsv($productsCsv, ['product_id', 'product_name', 'prod_category']);

$categories = ['makanan', 'minuman', 'pakaian_fashion', 'souvenir', 'makanan'];
$stmtProd = $pdo->prepare("
    INSERT INTO products (
        product_id, product_name, product_category_name, price, stock,
        product_description_length, product_photos_qty, product_weight_g,
        product_length_cm, product_height_cm, product_width_cm
    ) VALUES (
        :pid, :pname, :pcat, 50000.00, 100000,
        120, 1, 500, 20, 10, 15
    )
    ON DUPLICATE KEY UPDATE stock = 100000, price = 50000.00
");

for ($j = 1; $j <= 5; $j++) {
    $pid = sprintf('11111111-1111-1111-1111-%012d', $j);
    $pname = "JMeter Benchmark Item $j";
    $pcat = $categories[$j - 1];

    $stmtProd->execute([
        ':pid'   => $pid,
        ':pname' => $pname,
        ':pcat'  => $pcat
    ]);
    fputcsv($productsCsv, [$pid, $pname, $pcat]);
}
fclose($productsCsv);

// 3. Siapkan filters.csv (rentang harga spesifik agar memakai idx_order_items_price)
$filtersCsv = fopen(__DIR__ . '/filters.csv', 'w');
fputcsv($filtersCsv, ['category', 'min_price', 'max_price', 'month']);
$filterRows = [
    ['makanan', 10000, 25000, '2017-05'],
    ['minuman', 25000, 40000, '2017-06'],
    ['pakaian_fashion', 40000, 55000, '2017-07'],
    ['souvenir', 55000, 70000, '2017-08'],
    ['makanan', 70000, 85000, '2017-09'],
    ['minuman', 85000, 100000, '2017-10'],
    ['pakaian_fashion', 100000, 115000, '2017-11'],
    ['souvenir', 115000, 130000, '2017-12'],
    ['makanan', 120000, 135000, '2018-01'],
    ['minuman', 135000, 150000, '2018-02'],
    ['pakaian_fashion', 150000, 165000, '2018-03'],
    ['souvenir', 165000, 180000, '2018-04'],
    ['makanan', 180000, 195000, '2018-05'],
    ['minuman', 195000, 210000, '2018-06'],
    ['pakaian_fashion', 210000, 225000, '2018-07'],
    ['souvenir', 225000, 240000, '2018-08'],
];
foreach ($filterRows as $row) {
    fputcsv($filtersCsv, $row);
}
fclose($filtersCsv);

echo "Berhasil: 50 user uji, 5 produk uji (stok 100.000), dan 3 file CSV siap!\n";