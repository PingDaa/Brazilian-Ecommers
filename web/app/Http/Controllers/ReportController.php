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
        // Hanya Admin yang diizinkan mengakses halaman laporan
        if (!Auth::user()?->isAdmin()) {
            abort(403, 'Laporan Penjualan hanya dapat diakses oleh Admin.');
        }

        $selectedYear = $request->input('year', '');

        $cacheKey = 'monthly_sales_report_' . ($selectedYear ?: 'all');

        $reportData = Cache::remember($cacheKey, 300, function () use ($selectedYear) {
            $monthlyQuery = DB::table('orders as o')
                ->join('order_payments as op', 'o.order_id', '=', 'op.order_id')
                ->where('o.order_status', '!=', 'canceled')
                ->selectRaw("
                    DATE_FORMAT(o.order_purchase_timestamp, '%Y-%m') AS bulan,
                    COUNT(DISTINCT o.order_id) AS total_pesanan,
                    SUM(op.payment_value) AS total_pendapatan,
                    AVG(op.payment_value) AS rata_rata_transaksi
                ")
                ->groupBy('bulan')
                ->orderByDesc('bulan');

            if ($selectedYear !== '') {
                $monthlyQuery->whereYear('o.order_purchase_timestamp', (int) $selectedYear);
            }

            $monthlyRows = $monthlyQuery->limit(24)->get();

            $categoryRows = DB::table('order_items as oi')
                ->join('products as p', 'oi.product_id', '=', 'p.product_id')
                ->selectRaw("
                    p.product_category_name AS kategori,
                    SUM(oi.quantity) AS total_unit,
                    SUM(oi.price * oi.quantity) AS total_omzet
                ")
                ->groupBy('p.product_category_name')
                ->orderByDesc('total_omzet')
                ->get();

            return [
                'monthlyRows'  => $monthlyRows,
                'categoryRows' => $categoryRows,
            ];
        });

        $monthlyRows = $reportData['monthlyRows'];
        $totalRevenue = $monthlyRows->sum('total_pendapatan');
        $totalOrders = $monthlyRows->sum('total_pesanan');

        return view('reports.index', [
            'monthlyRows'  => $monthlyRows,
            'categoryRows' => $reportData['categoryRows'],
            'totalRevenue' => $totalRevenue,
            'totalOrders'  => $totalOrders,
            'selectedYear' => $selectedYear,
        ]);
    }
}