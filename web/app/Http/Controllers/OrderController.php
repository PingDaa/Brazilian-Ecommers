<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class OrderController extends Controller
{
    private array $statuses = ['created', 'approved', 'processing', 'shipped', 'delivered', 'canceled'];

    public function index(Request $request)
    {
        $user = Auth::user();
        if (!$user || (!$user->isAdmin() && !$user->isOperator())) {
            abort(403, 'Akses ditolak.');
        }

        $query = DB::table('order_items as oi')
            ->join('orders as o', 'oi.order_id', '=', 'o.order_id')
            ->join('products as p', 'oi.product_id', '=', 'p.product_id')
            ->join('customers as c', 'o.customer_id', '=', 'c.customer_id')
            ->select(
                'o.order_id',
                'o.order_status',
                'o.order_purchase_timestamp',
                'c.customer_name',
                'c.customer_city',
                'p.product_name',
                'oi.order_item_id',
                'oi.quantity',
                'oi.price',
                'oi.freight_value'
            );

        if ($request->filled('search')) {
            $s = trim($request->search);
            $query->where(function ($q) use ($s) {
                $q->where('o.order_id', 'like', $s . '%')
                  ->orWhere('p.product_name', 'like', '%' . $s . '%')
                  ->orWhere('c.customer_name', 'like', '%' . $s . '%');
            });
        }

        if ($request->filled('status') && in_array($request->status, $this->statuses, true)) {
            $query->where('o.order_status', $request->status);
        }

        if ($request->filled('date_from')) {
            $query->whereDate('o.order_purchase_timestamp', '>=', $request->date_from);
        }

        $items = $query->orderByDesc('o.order_purchase_timestamp')
            ->simplePaginate(15)
            ->withQueryString();

        return view('orders.index', [
            'items'    => $items,
            'statuses' => $this->statuses,
        ]);
    }

    public function updateStatus(Request $request, Order $order)
    {
        $user = Auth::user();
        if (!$user || (!$user->isAdmin() && !$user->isOperator())) {
            abort(403);
        }

        $validated = $request->validate([
            'order_status' => ['required', Rule::in($this->statuses)],
        ]);

        DB::statement('SET @current_user_id = ?', [Auth::id()]);
        $order->update(['order_status' => $validated['order_status']]);

        return back()->with('success', 'Status pesanan berhasil diperbarui.');
    }
}