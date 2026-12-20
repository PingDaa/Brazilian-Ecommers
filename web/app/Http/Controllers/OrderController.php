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

    public function items(Request $request)
    {
        $this->ensureStaff();

        $hasSearch   = $request->filled('search');
        $hasMinPrice = $request->filled('min_price') && is_numeric($request->min_price);
        $hasMaxPrice = $request->filled('max_price') && is_numeric($request->max_price);
        $hasFilter   = $hasSearch || $hasMinPrice || $hasMaxPrice;

        $applyPriceFilters = function ($q) use ($request, $hasMinPrice, $hasMaxPrice) {
            if ($hasMinPrice) {
                $q->where('oi.price', '>=', (float) $request->min_price);
            }
            if ($hasMaxPrice) {
                $q->where('oi.price', '<=', (float) $request->max_price);
            }
        };

        $baseQuery = DB::table('order_items as oi')
            ->join('products as p', 'oi.product_id', '=', 'p.product_id')
            ->select(
                'oi.order_id',
                'oi.order_item_id',
                'oi.product_id',
                'p.product_name',
                'oi.quantity',
                'oi.price'
            );

        $countBase = DB::table('order_items as oi');
        $applyPriceFilters($baseQuery);
        $applyPriceFilters($countBase);

        if ($hasSearch) {
            $s = trim((string) $request->search);

            if (preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i', $s)) {
                $totalRows = (clone $countBase)->where('oi.order_id', $s)->count();

                if ($totalRows > 0) {
                    $items = (clone $baseQuery)->where('oi.order_id', $s)->simplePaginate(15)->withQueryString();
                } else {
                    $totalRows = (clone $countBase)->where('oi.product_id', $s)->count();
                    $items = $totalRows > 0
                        ? (clone $baseQuery)->where('oi.product_id', $s)->simplePaginate(15)->withQueryString()
                        : (clone $baseQuery)->whereRaw('1 = 0')->simplePaginate(15)->withQueryString();
                }
            } elseif (preg_match('/^[0-9a-f]{8}[0-9a-f-]*$/i', $s)) {
                $totalRows = (clone $countBase)->where('oi.order_id', 'like', $s . '%')->count();

                if ($totalRows > 0) {
                    $items = (clone $baseQuery)->where('oi.order_id', 'like', $s . '%')->simplePaginate(15)->withQueryString();
                } else {
                    $totalRows = (clone $countBase)->where('oi.product_id', 'like', $s . '%')->count();
                    $items = $totalRows > 0
                        ? (clone $baseQuery)->where('oi.product_id', 'like', $s . '%')->simplePaginate(15)->withQueryString()
                        : (clone $baseQuery)->whereRaw('1 = 0')->simplePaginate(15)->withQueryString();
                }
            } else {
                $productIds = DB::table('products')
                    ->where('product_name', 'like', '%' . $s . '%')
                    ->pluck('product_id');

                if ($productIds->isEmpty()) {
                    $totalRows = 0;
                    $items = (clone $baseQuery)->whereRaw('1 = 0')->simplePaginate(15)->withQueryString();
                } else {
                    $totalRows = (clone $countBase)->whereIn('oi.product_id', $productIds)->count();
                    $items = $totalRows > 0
                        ? (clone $baseQuery)->whereIn('oi.product_id', $productIds)->simplePaginate(15)->withQueryString()
                        : (clone $baseQuery)->whereRaw('1 = 0')->simplePaginate(15)->withQueryString();
                }
            }
        } else {
            if (!$hasFilter) {
                $totalRows = Cache::remember('total_order_items_count', 300, function () {
                    return DB::table('order_items')->count();
                });
            } else {
                $totalRows = (clone $countBase)->count();
            }

            $items = $baseQuery->simplePaginate(15)->withQueryString();
        }

        return view('orders.items', [
            'items'     => $items,
            'totalRows' => $totalRows,
        ]);
    }
}