<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class OrderController extends Controller
{
    private array $statuses = ['created', 'approved', 'processing', 'shipped', 'delivered', 'canceled'];

    private function ensureStaff(): void
    {
        $user = Auth::user();
        if (!$user || (!$user->isAdmin() && !$user->isOperator())) {
            abort(403, 'Akses ditolak.');
        }
    }

    // Halaman 1: Proses Pesanan (Desain 14.jpg — tabel orders + customer + order_payments)
    public function index(Request $request)
    {
        $this->ensureStaff();

        $query = DB::table('orders as o')
            ->join('customers as c', 'o.customer_id', '=', 'c.customer_id')
            ->leftJoin('order_payments as op', 'o.order_id', '=', 'op.order_id')
            ->select(
                'o.order_id',
                'o.order_status',
                'o.order_purchase_timestamp',
                'c.customer_name',
                'c.customer_city',
                'op.payment_type',
                'op.payment_value'
            );

        if ($request->filled('status') && in_array($request->status, $this->statuses, true)) {
            $query->where('o.order_status', $request->status);
        }

        if ($request->filled('search')) {
            $s = trim($request->search);
            $query->where(function ($q) use ($s) {
                $q->where('o.order_id', 'like', $s . '%')
                  ->orWhere('c.customer_name', 'like', '%' . $s . '%');
            });
        }

        $orders = $query->orderByDesc('o.order_purchase_timestamp')
            ->simplePaginate(12)
            ->withQueryString();

        return view('orders.index', [
            'orders'   => $orders,
            'statuses' => $this->statuses,
        ]);
    }

    // Update status pesanan (memicu trigger audit_logs)
    public function updateStatus(Request $request, Order $order)
    {
        $this->ensureStaff();

        $validated = $request->validate([
            'order_status' => ['required', Rule::in($this->statuses)],
        ]);

        DB::statement('SET @current_user_id = ?', [Auth::id()]);
        $order->update(['order_status' => $validated['order_status']]);
        Cache::forget('operator_dashboard_stats');

        return back()->with('success', 'Status pesanan berhasil diperbarui menjadi ' . strtoupper($validated['order_status']) . '.');
    }

    // Halaman 2: Pencarian & Filter Order_Item (Desain 15.jpg — 1.000.000+ baris)
    public function items(Request $request)
    {
        $this->ensureStaff();

        $hasFilter = $request->filled('search') || $request->filled('min_price') || $request->filled('max_price');

        $query = DB::table('order_items as oi')
            ->join('products as p', 'oi.product_id', '=', 'p.product_id')
            ->select(
                'oi.order_id',
                'oi.order_item_id',
                'oi.product_id',
                'p.product_name',
                'oi.quantity',
                'oi.price'
            );

        if ($request->filled('search')) {
            $s = trim($request->search);
            $query->where(function ($q) use ($s) {
                $q->where('oi.order_id', 'like', $s . '%')
                  ->orWhere('oi.product_id', 'like', $s . '%')
                  ->orWhere('p.product_name', 'like', '%' . $s . '%');
            });
        }

        if ($request->filled('min_price') && is_numeric($request->min_price)) {
            $query->where('oi.price', '>=', (float) $request->min_price);
        }

        if ($request->filled('max_price') && is_numeric($request->max_price)) {
            $query->where('oi.price', '<=', (float) $request->max_price);
        }

        if (!$hasFilter) {
            $totalRows = Cache::remember('total_order_items_count', 300, function () {
                return DB::table('order_items')->count();
            });
        } else {
            $totalRows = (clone $query)->count();
        }

        $items = $query->simplePaginate(15)->withQueryString();

        return view('orders.items', [
            'items'     => $items,
            'totalRows' => $totalRows,
        ]);
    }
}