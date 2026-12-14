<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\OperatorCustomerController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\ShopController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return redirect()->route('login');
});

// Autentikasi
Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/login', [AuthController::class, 'login'])->name('login.post');
Route::post('/register', [AuthController::class, 'register'])->name('register.post');
Route::post('/logout', [AuthController::class, 'logout'])->name('logout')->middleware('auth');

Route::middleware('auth')->group(function () {
    // Dashboard (Admin & Operator; Pelanggan otomatis diarahkan ke Katalog)
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Modul Admin & Operator
    Route::resource('products', ProductController::class)->except(['show']);
    Route::resource('customers', CustomerController::class)->except(['show']);
    Route::get('/orders', [OrderController::class, 'index'])->name('orders.index');
    Route::patch('/orders/{order}/status', [OrderController::class, 'updateStatus'])->name('orders.status');
    Route::get('/order-items', [OrderController::class, 'items'])->name('order-items.index');
    Route::get('/pelanggan-view', [OperatorCustomerController::class, 'index'])->name('operator.customers');

    // Laporan Penjualan per Bulan (Khusus Admin)
    Route::get('/reports', [ReportController::class, 'index'])->name('reports.index');

    // Modul Pelanggan (Katalog, Keranjang & Checkout, Pesanan Saya, Akun Saya)
    Route::get('/katalog', [ShopController::class, 'catalog'])->name('catalog.index');
    Route::post('/keranjang/tambah/{product}', [ShopController::class, 'addToCart'])->name('cart.add');
    Route::post('/keranjang/ubah/{product}', [ShopController::class, 'updateCart'])->name('cart.update');
    Route::get('/checkout', [ShopController::class, 'checkout'])->name('checkout.index');
    Route::post('/checkout', [ShopController::class, 'processCheckout'])->name('checkout.process');
    Route::get('/pesanan-saya', [ShopController::class, 'myOrders'])->name('pelanggan.orders');
    Route::get('/akun-saya', [ShopController::class, 'account'])->name('pelanggan.account');
    Route::delete('/akun-saya', [ShopController::class, 'deleteAccount'])->name('pelanggan.delete');
});