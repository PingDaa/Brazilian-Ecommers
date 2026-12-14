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
        gap: 28px;
        max-width: 980px;
        margin: 0 auto 28px;
    }
    .stat-card {
        background-color: var(--bm-surface);
        border-radius: 26px;
        padding: 22px 26px;
    }
    .stat-label {
        font-size: 0.95rem;
        font-weight: 600;
        color: var(--bm-navy);
        margin-bottom: 6px;
    }
    .stat-sub {
        font-size: 0.72rem;
        color: var(--bm-navy);
        opacity: 0.8;
        margin-bottom: 4px;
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
            <div class="stat-label" style="margin-bottom:2px;">Produk Stok Menipis</div>
            <div class="stat-sub">&le; 10 unit</div>
            <div class="stat-value">{{ number_format($lowStockProducts) }}</div>
        </div>
    </div>

    <div class="surface-box" style="overflow-x: auto;">
        <div style="margin-bottom: 14px;">
            <div style="font-weight: 700; font-size: 1rem;">Daftar Pelanggan Publik</div>
            <div style="font-size: 0.76rem; opacity: 0.8;">Sumber: VIEW <code>v_customers_public</code> (7 pelanggan terbaru)</div>
        </div>

        <table class="op-grid-table">
            <thead>
                <tr>
                    <th style="width: 55px;">No.</th>
                    <th>Nama Pelanggan</th>
                    <th>Email</th>
                    <th>Kota</th>
                    <th>Provinsi</th>
                    <th>Kode Pos</th>
                </tr>
            </thead>
            <tbody>
                @forelse($publicCustomers as $idx => $cust)
                    <tr>
                        <td>{{ $idx + 1 }}</td>
                        <td>{{ $cust->customer_name }}</td>
                        <td>{{ $cust->customer_email }}</td>
                        <td>{{ $cust->customer_city }}</td>
                        <td>{{ $cust->customer_state }}</td>
                        <td>{{ $cust->customer_zip_code_prefix }}</td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="6" style="text-align:center; padding:18px;">Belum ada data pelanggan publik.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>
    </div>
@endif
@endsection