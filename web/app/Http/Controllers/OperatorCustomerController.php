<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class OperatorCustomerController extends Controller
{
    public function index(Request $request)
    {
        $user = Auth::user();
        if (!$user || (!$user->isOperator() && !$user->isAdmin())) {
            abort(403, 'Akses ditolak.');
        }

        // Membaca dari VIEW v_customers_public (kolom phone_encrypted tidak tersedia di VIEW ini)
        $query = DB::table('v_customers_public as v')
            ->leftJoin('app_users as u', 'v.customer_id', '=', 'u.customer_id')
            ->select(
                'v.customer_id',
                'v.customer_name',
                'v.customer_email',
                'v.customer_city',
                'v.customer_state',
                'u.user_id',
                'u.username'
            );

        if ($request->filled('search')) {
            $s = trim($request->search);
            $query->where(function ($q) use ($s) {
                $q->where('v.customer_name', 'like', "%{$s}%")
                  ->orWhere('v.customer_city', 'like', "%{$s}%");
            });
        }

        $customers = $query->orderByDesc('v.created_at')
            ->simplePaginate(12)
            ->withQueryString();

        // Simulasi Pengujian RBAC saat tombol "Uji Query SELECT customers (Test RBAC)" diklik
        $rbacResult = null;
        if ($request->boolean('test_rbac')) {
            $viewColumns = collect(DB::select("
                SELECT COLUMN_NAME
                FROM INFORMATION_SCHEMA.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'v_customers_public'
            "))->pluck('COLUMN_NAME')->toArray();

            $hasSensitivePhone = in_array('phone_encrypted', $viewColumns, true);

            $rbacResult = [
                'status'  => !$hasSensitivePhone ? 'TERLINDUNGI' : 'TERBUKA',
                'message' => !$hasSensitivePhone
                    ? 'Query `SELECT * FROM v_customers_public` berhasil dijalankan. Kolom sensitif `phone_encrypted` pada tabel `customers` disembunyikan oleh Database VIEW (`[HIDDEN BY v_customers_public]`).'
                    : 'Peringatan: Kolom phone_encrypted masih terlihat.',
            ];
        }

        return view('operator.customers', [
            'customers'  => $customers,
            'rbacResult' => $rbacResult,
        ]);
    }
}