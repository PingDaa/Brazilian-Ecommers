<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    public function index(Request $request)
    {
        if (!Auth::user()?->isAdmin()) {
            abort(403, 'Laporan Penjualan hanya dapat diakses oleh Admin.');
        }

        $availableMonths = Cache::remember('report_available_months_v1', 600, function () {
            return DB::table('orders')
                ->selectRaw("DISTINCT DATE_FORMAT(order_purchase_timestamp, '%Y-%m') AS ym")
                ->orderByDesc('ym')
                ->pluck('ym')
                ->filter()
                ->values()
                ->all();
        });

        $requestedMonth = (string) $request->input('month', '');
        $selectedMonth = in_array($requestedMonth, $availableMonths, true)
            ? $requestedMonth
            : ($availableMonths[0] ?? date('Y-m'));

        $cacheKey = 'monthly_sales_report_v3_' . $selectedMonth;

        $reportData = Cache::remember($cacheKey, 300, function () use ($selectedMonth) {
            $startDate = $selectedMonth . '-01 00:00:00';
            $endDate   = date('Y-m-d 00:00:00', strtotime($startDate . ' +1 month'));

            $dailyRows = DB::table('orders as o')
                ->join('order_payments as op', 'o.order_id', '=', 'op.order_id')
                ->where('o.order_purchase_timestamp', '>=', $startDate)
                ->where('o.order_purchase_timestamp', '<', $endDate)
                ->where('o.order_status', '!=', 'canceled')
                ->selectRaw("
                    DATE(o.order_purchase_timestamp) AS tanggal,
                    COUNT(o.order_id) AS total_pesanan,
                    SUM(op.payment_value) AS total_pendapatan,
                    AVG(op.payment_value) AS rata_rata_transaksi
                ")
                ->groupBy('tanggal')
                ->orderByDesc('tanggal')
                ->get();

            $categoryRows = DB::table('orders as o')
                ->join('order_items as oi', 'o.order_id', '=', 'oi.order_id')
                ->join('products as p', 'oi.product_id', '=', 'p.product_id')
                ->where('o.order_purchase_timestamp', '>=', $startDate)
                ->where('o.order_purchase_timestamp', '<', $endDate)
                ->where('o.order_status', '!=', 'canceled')
                ->selectRaw("
                    p.product_category_name AS kategori,
                    SUM(oi.quantity) AS total_unit,
                    SUM(oi.price * oi.quantity) AS total_omzet
                ")
                ->groupBy('p.product_category_name')
                ->orderByDesc('total_omzet')
                ->get();

            return [
                'dailyRows'    => $dailyRows->map(fn ($row) => (array) $row)->all(),
                'categoryRows' => $categoryRows->map(fn ($row) => (array) $row)->all(),
            ];
        });

        $dailyRows    = collect($reportData['dailyRows'])->map(fn ($row) => (object) $row);
        $categoryRows = collect($reportData['categoryRows'])->map(fn ($row) => (object) $row);
        $totalRevenue = $dailyRows->sum('total_pendapatan');
        $totalOrders  = $dailyRows->sum('total_pesanan');
        $avgOrder     = $totalOrders > 0 ? ($totalRevenue / $totalOrders) : 0;

        return view('reports.index', [
            'dailyRows'       => $dailyRows,
            'categoryRows'    => $categoryRows,
            'totalRevenue'    => $totalRevenue,
            'totalOrders'     => $totalOrders,
            'avgOrder'        => $avgOrder,
            'availableMonths' => $availableMonths,
            'selectedMonth'   => $selectedMonth,
        ]);
    }
}