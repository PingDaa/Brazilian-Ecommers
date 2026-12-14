@extends('layouts.app')

@section('title', 'Dashboard — Brazilian Mart')

@section('content')
<div class="d-flex justify-content-between align-items-center mb-4">
    <div>
        <h4 class="fw-bold mb-0">Dashboard {{ ucfirst($user->role) }}</h4>
        <p class="text-muted small mb-0">Selamat datang kembali, <strong>{{ $user->username }}</strong>.</p>
    </div>
</div>

{{-- TAMPILAN KHUSUS ADMIN --}}
@if($user->isAdmin())
    <div class="row g-3 mb-4">
        <div class="col-md-3">
            <div class="card border-0 shadow-sm">
                <div class="card-body">
                    <div class="text-muted small">Total Produk</div>
                    <div class="fs-4 fw-bold">{{ number_format($totalProducts) }}</div>
                </div>
            </div>
        </div>
        <div class="col-md-3">
            <div class="card border-0 shadow-sm">
                <div class="card-body">
                    <div class="text-muted small">Total Pelanggan</div>
                    <div class="fs-4 fw-bold">{{ number_format($totalCustomers) }}</div>
                </div>
            </div>
        </div>
        <div class="col-md-3">
            <div class="card border-0 shadow-sm">
                <div class="card-body">
                    <div class="text-muted small">Total Pesanan (Orders)</div>
                    <div class="fs-4 fw-bold">{{ number_format($totalOrders) }}</div>
                </div>
            </div>
        </div>
        <div class="col-md-3">
            <div class="card border-0 shadow-sm">
                <div class="card-body">
                    <div class="text-muted small">Total Item Transaksi</div>
                    <div class="fs-4 fw-bold text-primary">{{ number_format($totalOrderItems) }}</div>
                </div>
            </div>
        </div>
    </div>

    <div class="card border-0 shadow-sm">
        <div class="card-header bg-white fw-semibold">Aktivitas Audit Log Terbaru</div>
        <div class="table-responsive">
            <table class="table table-hover mb-0 small">
                <thead class="table-light">
                    <tr>
                        <th>Waktu</th>
                        <th>User</th>
                        <th>Tabel</th>
                        <th>Aksi</th>
                        <th>Record ID</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($recentLogs as $log)
                        <tr>
                            <td>{{ $log->changed_at }}</td>
                            <td>{{ $log->user->username ?? 'User #' . $log->user_id }}</td>
                            <td><code>{{ $log->table_name }}</code></td>
                            <td><span class="badge bg-secondary">{{ $log->action_type }}</span></td>
                            <td><code>{{ $log->record_id }}</code></td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="5" class="text-center text-muted py-3">Belum ada aktivitas audit log tercatat.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>

{{-- TAMPILAN KHUSUS OPERATOR (MEMBACA VIEW v_customers_public) --}}
@elseif($user->isOperator())
    <div class="row g-3 mb-4">
        <div class="col-md-6">
            <div class="card border-0 shadow-sm">
                <div class="card-body">
                    <div class="text-muted small">Pesanan Perlu Diproses</div>
                    <div class="fs-4 fw-bold text-warning">{{ number_format($pendingOrders) }}</div>
                </div>
            </div>
        </div>
        <div class="col-md-6">
            <div class="card border-0 shadow-sm">
                <div class="card-body">
                    <div class="text-muted small">Produk Stok Menipis (&le; 10)</div>
                    <div class="fs-4 fw-bold text-danger">{{ number_format($lowStockProducts) }}</div>
                </div>
            </div>
        </div>
    </div>

    <div class="card border-0 shadow-sm">
        <div class="card-header bg-white d-flex justify-content-between align-items-center">
            <span class="fw-semibold">Daftar Pelanggan Publik (Sumber: View <code>v_customers_public</code>)</span>
            <span class="badge bg-info text-dark">Kolom Telepon Terlindungi</span>
        </div>
        <div class="table-responsive">
            <table class="table table-hover mb-0 small">
                <thead class="table-light">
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
    </div>

{{-- TAMPILAN KHUSUS PELANGGAN --}}
@elseif($user->isPelanggan())
    <div class="row g-4">
        <div class="col-md-4">
            <div class="card border-0 shadow-sm">
                <div class="card-header bg-white fw-semibold">Profil Pelanggan</div>
                <div class="card-body small">
                    @if($customer)
                        <p class="mb-2"><strong>Nama:</strong><br>{{ $customer->customer_name }}</p>
                        <p class="mb-2"><strong>Email:</strong><br>{{ $customer->customer_email }}</p>
                        <p class="mb-2"><strong>No. Telepon (Terdekripsi):</strong><br>{{ $customer->decrypted_phone }}</p>
                        <p class="mb-0"><strong>Alamat:</strong><br>{{ $customer->customer_city }}, {{ $customer->customer_state }} ({{ $customer->customer_zip_code_prefix }})</p>
                    @else
                        <p class="text-muted mb-0">Profil customer belum tertaut dengan akun ini.</p>
                    @endif
                </div>
            </div>
        </div>

        <div class="col-md-8">
            <div class="card border-0 shadow-sm">
                <div class="card-header bg-white fw-semibold">5 Riwayat Pesanan Terakhir Anda</div>
                <div class="table-responsive">
                    <table class="table table-hover mb-0 small">
                        <thead class="table-light">
                            <tr>
                                <th>Order ID</th>
                                <th>Tanggal</th>
                                <th>Status</th>
                                <th>Total Bayar</th>
                            </tr>
                        </thead>
                        <tbody>
                            @forelse($myOrders as $order)
                                <tr>
                                    <td><code>{{ substr($order->order_id, 0, 8) }}...</code></td>
                                    <td>{{ $order->order_purchase_timestamp?->format('d M Y H:i') }}</td>
                                    <td><span class="badge bg-primary">{{ $order->order_status }}</span></td>
                                    <td>Rp {{ number_format($order->payment->payment_value ?? 0, 2, ',', '.') }}</td>
                                </tr>
                            @empty
                                <tr>
                                    <td colspan="4" class="text-center text-muted py-3">Anda belum memiliki riwayat pesanan.</td>
                                </tr>
                            @endforelse
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
@endif
@endsection