<?php

namespace App\Http\Controllers;

use App\Models\AppUser;
use App\Models\AuditLog;
use App\Models\Customer;
use App\Models\CustomerPublic;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Support\Facades\Auth;

class DashboardController extends Controller
{
    public function index()
    {
        /** @var AppUser $user */
        $user = Auth::user();
        $data = ['user' => $user];

        if ($user->isAdmin()) {
            $data['totalProducts']   = Product::count();
            $data['totalCustomers']  = Customer::count();
            $data['totalOrders']     = Order::count();
            $data['totalOrderItems'] = OrderItem::count();
            $data['recentLogs']      = AuditLog::with('user')
                ->orderByDesc('changed_at')
                ->limit(5)
                ->get();
        } elseif ($user->isOperator()) {
            $data['pendingOrders']    = Order::whereIn('order_status', ['created', 'approved', 'processing'])->count();
            $data['lowStockProducts'] = Product::where('stock', '<=', 10)->count();
            // Membaca dari VIEW v_customers_public sehingga kolom phone_encrypted tersembunyi
            $data['publicCustomers']  = CustomerPublic::orderByDesc('created_at')
                ->limit(8)
                ->get();
        } elseif ($user->isPelanggan()) {
            $customer = Customer::where('customer_id', $user->customer_id)->first();
            $data['customer'] = $customer;
            $data['myOrders'] = Order::with(['payment', 'items.product'])
                ->where('customer_id', $user->customer_id)
                ->orderByDesc('order_purchase_timestamp')
                ->limit(5)
                ->get();
        }

        return view('dashboard', $data);
    }
}