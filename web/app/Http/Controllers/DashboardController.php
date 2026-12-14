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
use Illuminate\Support\Facades\Cache;

class DashboardController extends Controller
{
    public function index()
    {
        /** @var AppUser $user */
        $user = Auth::user();

        // Pelanggan langsung diarahkan ke Katalog Oleh-Oleh sesuai desain UI
        if ($user->isPelanggan()) {
            return redirect()->route('catalog.index');
        }

        $data = ['user' => $user];

        if ($user->isAdmin()) {
            $stats = Cache::remember('admin_dashboard_stats', 300, function () {
                return [
                    'totalProducts'   => Product::count(),
                    'totalCustomers'  => Customer::count(),
                    'totalOrders'     => Order::count(),
                    'totalOrderItems' => OrderItem::count(),
                ];
            });

            $data = array_merge($data, $stats);
            $data['recentLogs'] = AuditLog::with('user')
                ->orderByDesc('log_id')
                ->limit(8)
                ->get();
        } elseif ($user->isOperator()) {
            $data['pendingOrders']    = Order::whereIn('order_status', ['created', 'approved', 'processing'])->count();
            $data['lowStockProducts'] = Product::where('stock', '<=', 10)->count();
            $data['publicCustomers']  = CustomerPublic::orderByDesc('created_at')->limit(8)->get();
        }

        return view('dashboard', $data);
    }
}