<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderPayment;
use App\Models\Product;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ShopController extends Controller
{
    private array $categories = ['makanan', 'minuman', 'pakaian_fashion', 'souvenir'];
    private array $paymentTypes = [
        'bank_transfer' => 'Transfer Bank',
        'e_wallet'      => 'E-Wallet (QRIS / GoPay / OVO)',
        'credit_card'   => 'Kartu Kredit',
        'debit_card'    => 'Kartu Debit',
        'voucher'       => 'Voucher Belanja',
    ];

    private function ensurePelanggan()
    {
        $user = Auth::user();
        if (!$user || !$user->isPelanggan()) {
            abort(403, 'Halaman ini khusus untuk Pelanggan.');
        }
        return $user;
    }

    // 1. Katalog Oleh-Oleh (Desain 8.png - tanpa foto produk)
    public function catalog(Request $request)
    {
        $this->ensurePelanggan();

        $query = Product::query();

        if ($request->filled('category') && in_array($request->category, $this->categories, true)) {
            $query->where('product_category_name', $request->category);
        }

        if ($request->filled('search')) {
            $query->where('product_name', 'like', '%' . $request->search . '%');
        }

        $products = $query->orderByDesc('stock')->orderBy('product_name')->simplePaginate(12)->withQueryString();
        $cart = session('bm_cart', []);

        return view('pelanggan.catalog', [
            'products'   => $products,
            'categories' => $this->categories,
            'cart'       => $cart,
        ]);
    }

    public function addToCart(Product $product)
    {
        $this->ensurePelanggan();

        if ($product->stock <= 0) {
            return back()->with('error', 'Maaf, stok produk habis.');
        }

        $cart = session('bm_cart', []);
        $currentQty = $cart[$product->product_id] ?? 0;

        if ($currentQty + 1 > $product->stock) {
            return back()->with('error', 'Jumlah di keranjang sudah mencapai batas stok tersedia.');
        }

        $cart[$product->product_id] = $currentQty + 1;
        session(['bm_cart' => $cart]);

        return back()->with('success', $product->product_name . ' ditambahkan ke keranjang.');
    }

    public function updateCart(Request $request, Product $product)
    {
        $this->ensurePelanggan();

        $action = $request->input('action');
        $cart = session('bm_cart', []);
        $qty = $cart[$product->product_id] ?? 0;

        if ($action === 'inc') {
            if ($qty + 1 <= $product->stock) {
                $cart[$product->product_id] = $qty + 1;
            }
        } elseif ($action === 'dec') {
            if ($qty - 1 > 0) {
                $cart[$product->product_id] = $qty - 1;
            } else {
                unset($cart[$product->product_id]);
            }
        }

        session(['bm_cart' => $cart]);
        return redirect()->route('checkout.index');
    }

    // 2. Keranjang & Checkout (Desain 9.png)
    public function checkout()
    {
        $user = $this->ensurePelanggan();
        $customer = Customer::where('customer_id', $user->customer_id)->first();
        $cart = session('bm_cart', []);

        $products = Product::whereIn('product_id', array_keys($cart))->get()->keyBy('product_id');
        $cartItems = [];
        $subtotal = 0;

        foreach ($cart as $productId => $qty) {
            if (isset($products[$productId])) {
                $prod = $products[$productId];
                $lineTotal = $prod->price * $qty;
                $subtotal += $lineTotal;
                $cartItems[] = [
                    'product'    => $prod,
                    'quantity'   => $qty,
                    'line_total' => $lineTotal,
                ];
            }
        }

        return view('pelanggan.checkout', [
            'customer'     => $customer,
            'cartItems'    => $cartItems,
            'subtotal'     => $subtotal,
            'paymentTypes' => $this->paymentTypes,
        ]);
    }

    // Transaksi Multi-Tabel Atomik (orders + order_items + order_payments + decrement stock)
    public function processCheckout(Request $request)
    {
        $user = $this->ensurePelanggan();
        $customer = Customer::where('customer_id', $user->customer_id)->firstOrFail();

        $request->validate([
            'payment_type' => ['required', Rule::in(array_keys($this->paymentTypes))],
        ]);

        $cart = session('bm_cart', []);
        if (empty($cart)) {
            return redirect()->route('catalog.index')->with('error', 'Keranjang belanja masih kosong.');
        }

        try {
            DB::transaction(function () use ($user, $customer, $cart, $request) {
                DB::statement('SET @current_user_id = ?', [$user->user_id]);

                $orderId = (string) Str::uuid();
                $now = now();
                $totalPayment = 0;

                Order::create([
                    'order_id'                      => $orderId,
                    'customer_id'                   => $customer->customer_id,
                    'order_status'                  => 'approved',
                    'order_purchase_timestamp'      => $now,
                    'order_approved_at'             => $now,
                    'order_estimated_delivery_date' => $now->copy()->addDays(4),
                ]);

                $itemIndex = 1;
                foreach ($cart as $productId => $qty) {
                    $product = Product::where('product_id', $productId)->lockForUpdate()->firstOrFail();

                    if ($product->stock < $qty) {
                        throw new \RuntimeException("Stok {$product->product_name} tidak mencukupi.");
                    }

                    $freight = 15000;
                    OrderItem::create([
                        'order_id'            => $orderId,
                        'order_item_id'       => $itemIndex++,
                        'product_id'          => $product->product_id,
                        'quantity'            => $qty,
                        'shipping_limit_date' => $now->copy()->addDays(2),
                        'price'               => $product->price,
                        'freight_value'       => $freight,
                    ]);

                    $product->decrement('stock', $qty);
                    $totalPayment += ($product->price * $qty) + $freight;
                }

                OrderPayment::create([
                    'payment_id'    => (string) Str::uuid(),
                    'order_id'      => $orderId,
                    'payment_type'  => $request->payment_type,
                    'payment_value' => $totalPayment,
                ]);
            });

            session()->forget('bm_cart');
            Cache::forget('admin_dashboard_stats');
            Cache::forget('monthly_sales_report_all');
            Cache::forget('monthly_sales_report_' . now()->year);

            return redirect()->route('pelanggan.orders')
                ->with('success', 'Pesanan berhasil dibuat dan pembayaran tercatat!');
        } catch (\Throwable $e) {
            return back()->with('error', 'Transaksi gagal: ' . $e->getMessage());
        }
    }

    // 3. Pesanan Saya (Desain 10.png)
    public function myOrders(Request $request)
    {
        $user = $this->ensurePelanggan();
        $customer = Customer::where('customer_id', $user->customer_id)->first();

        $query = Order::with(['items.product', 'payment'])
            ->where('customer_id', $user->customer_id);

        if ($request->filled('status') && in_array($request->status, ['approved', 'processing', 'shipped', 'delivered', 'canceled'], true)) {
            $query->where('order_status', $request->status);
        }

        $orders = $query->orderByDesc('order_purchase_timestamp')->simplePaginate(10)->withQueryString();

        return view('pelanggan.orders', [
            'orders'   => $orders,
            'customer' => $customer,
        ]);
    }

    // 4. Akun Saya (Desain 11.png)
    public function account()
    {
        $user = $this->ensurePelanggan();
        $customer = Customer::where('customer_id', $user->customer_id)->first();

        return view('pelanggan.account', [
            'user'     => $user,
            'customer' => $customer,
        ]);
    }

    public function deleteAccount(Request $request)
    {
        $user = $this->ensurePelanggan();
        $customer = Customer::where('customer_id', $user->customer_id)->first();

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        try {
            DB::transaction(function () use ($user, $customer) {
                $user->delete();
                if ($customer) {
                    $customer->delete();
                }
            });
        } catch (QueryException $e) {
            // Jika sudah memiliki transaksi (FK ON DELETE RESTRICT), nonaktifkan akun agar riwayat tetap utuh
            $user->update(['is_active' => 0]);
        }

        return redirect()->route('login')->with('success', 'Akun Anda telah ditutup.');
    }
}