@extends('layouts.app')

@section('title', 'Dashboard ' . ucfirst($user->role) . ' — Brazilian Mart')

@push('styles')
<style>
    .stats-grid-4 {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 20px;
        margin-bottom: 28px;
    }
    .stats-grid-2 {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 20px;
        margin-bottom: 28px;
    }
    .stat-card {
        background-color: var(--bm-surface);
        border-radius: 26px;
        padding: 22px 24px;
    }
    .stat-label {
        font-size: 0.95rem;
        font-weight: 500;
        color: var(--bm-navy);
        margin-bottom: 8px;
    }
    .stat-value {
        font-size: 2rem;
        font-weight: 700;
        color: var(--bm-green);
        line-height: 1.1;
    }
    @media (max-width: 900px) {
        .stats-grid-4, .stats-grid-2 { grid-template-columns: 1fr 1fr; }
    }
    @media (max-width: 540px) {
        .stats-grid-4, .stats-grid-2 { grid-template-columns: 1fr; }
    }
</style>
@endpush

@section('content')
<div class="page-header">
    <div>
        <h1 class="page-title">Dashboard {{ ucfirst($user->role) }}</h1>
        <p class="page-subtitle">Selamat datang kembali, <strong>{{ $user->username }}</strong></p>
    </div>
</div>

@if($user->isAdmin())
    <div class="stats-grid-4">
        <div class="stat-card">
            <div class="stat-label">Total Produk</div>
            <div class="stat-value">{{ number_format($totalProducts) }}</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">Total Pelanggan</div>
            <div class="stat-value">{{ number_format($totalCustomers) }}</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">Total Pesanan (Orders)</div>
            <div class="stat-value">{{ number_format($totalOrders) }}</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">Total Item Transaksi</div>
            <div class="stat-value">{{ number_format($totalOrderItems) }}</div>
        </div>
    </div>

    <div class="bm-table-wrap">
        <div class="bm-table-title">Aktivitas Audit Log Terbaru</div>
        <table class="bm-table">
            <thead>
                <tr>
                    <th>Waktu</th>
                    <th>User</th>
                    <th>Tabel</th>
                    <th>Aksi</th>
                    <th>Record Id</th>
                </tr>
            </thead>
            <tbody>
                @forelse($recentLogs as $log)
                    <tr>
                        <td>{{ $log->changed_at }}</td>
                        <td>{{ $log->user->username ?? 'User #' . $log->user_id }}</td>
                        <td>{{ $log->table_name }}</td>
                        <td><span class="badge-pill-outline">{{ $log->action_type }}</span></td>
                        <td>{{ $log->record_id }}</td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="5" style="text-align: center; padding: 20px;">Belum ada aktivitas audit log tercatat.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>
    </div>

@elseif($user->isOperator())
    <div class="stats-grid-2">
        <div class="stat-card">
            <div class="stat-label">Pesanan Perlu Diproses</div>
            <div class="stat-value">{{ number_format($pendingOrders) }}</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">Produk Stok Menipis (&le; 10 unit)</div>
            <div class="stat-value">{{ number_format($lowStockProducts) }}</div>
        </div>
    </div>

    <div class="bm-table-wrap">
        <div class="bm-table-title">Daftar Pelanggan Publik (View <code>v_customers_public</code> — Tanpa Telepon)</div>
        <table class="bm-table">
            <thead>
                <tr>
                    <th>Nama Pelanggan</th>
                    <th>Email</th>
                    <th>Kota</th>
                    <th>Provinsi</th>
                    <th>Kode Pos</th>
                </tr>
            </thead>
            <tbody>
                @foreach($publicCustomers as $cust)
                    <tr>
                        <td>{{ $cust->customer_name }}</td>
                        <td>{{ $cust->customer_email }}</td>
                        <td>{{ $cust->customer_city }}</td>
                        <td>{{ $cust->customer_state }}</td>
                        <td>{{ $cust->customer_zip_code_prefix }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>
@endif
@endsection