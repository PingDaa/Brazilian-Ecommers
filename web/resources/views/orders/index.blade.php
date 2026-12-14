@extends('layouts.app')

@section('title', 'Proses Pesanan — Brazilian Mart')

@push('styles')
<style>
    .status-pills-row {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin: 14px 0 20px;
    }
    .status-pill-btn {
        text-decoration: none;
        padding: 6px 20px;
        border-radius: 999px;
        border: 1.5px solid var(--bm-green-dark);
        font-size: 0.82rem;
        font-weight: 600;
        color: var(--bm-navy);
        background-color: #E3E7EB;
        transition: all 0.15s;
    }
    .status-pill-btn.active {
        background-color: var(--bm-green);
        color: #FFFFFF;
        border-color: var(--bm-green);
    }
    .btn-save-status {
        background-color: var(--bm-green);
        color: #FFFFFF;
        border: 1.5px solid var(--bm-navy);
        border-radius: 999px;
        padding: 5px 14px;
        font-family: inherit;
        font-size: 0.78rem;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
    }
    .btn-save-status:hover {
        background-color: var(--bm-green-hover);
    }
</style>
@endpush

@section('content')
<div class="page-header">
    <div>
        <h1 class="page-title">Proses Pesanan</h1>
        <p class="page-subtitle">Pantau transaksi masuk dan perbarui status pengiriman pelanggan</p>
    </div>
</div>

<div class="surface-box" style="overflow-x: auto;">
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
        <div style="font-weight:700; font-size:1.05rem;">Daftar Pesanan</div>

        <form action="{{ route('orders.index') }}" method="GET" style="display:flex; gap:8px;">
            @if(request('status'))
                <input type="hidden" name="status" value="{{ request('status') }}">
            @endif
            <input type="text" name="search" value="{{ request('search') }}"
                   class="bm-input" style="height:36px; width:240px; border-color:#4A4A4A;"
                   placeholder="Cari Order ID / Pelanggan...">
            @if(request('search'))
                <a href="{{ route('orders.index', ['status' => request('status')]) }}" class="btn-bm-outline" style="height:36px; padding:0 14px;">Reset</a>
            @endif
        </form>
    </div>

    @php
        $statusTabs = [
            ''           => 'Semua',
            'approved'   => 'Disetujui',
            'processing' => 'Dalam Proses',
            'shipped'    => 'Dalam Pengiriman',
            'delivered'  => 'Terkirim',
            'canceled'   => 'Dibatalkan',
        ];
    @endphp

    <div class="status-pills-row">
        @foreach($statusTabs as $val => $label)
            <a href="{{ route('orders.index', array_filter(['status' => $val, 'search' => request('search')])) }}"
               class="status-pill-btn {{ request('status', '') === $val ? 'active' : '' }}">
                {{ $label }}
            </a>
        @endforeach
    </div>

    <table class="op-clean-table">
        <thead>
            <tr>
                <th>order_id</th>
                <th>Pelanggan &amp; Kota</th>
                <th>order_purchase_timestamp</th>
                <th>Pembayaran (1:1)</th>
                <th>order_status</th>
                <th>Aksi</th>
            </tr>
        </thead>
        <tbody>
            @forelse($orders as $order)
                <tr>
                    <td><code>{{ substr($order->order_id, 0, 14) }}...</code></td>
                    <td>{{ $order->customer_name }} ({{ $order->customer_city }})</td>
                    <td>{{ $order->order_purchase_timestamp }}</td>
                    <td>
                        Rp {{ number_format($order->payment_value ?? 0, 0, ',', '.') }}
                        ({{ $order->payment_type ?? '-' }})
                    </td>
                    <td colspan="2">
                        <form action="{{ route('orders.status', $order->order_id) }}" method="POST"
                              style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
                            @csrf
                            @method('PATCH')
                            <select name="order_status"
                                    style="height:32px; border:1px solid #8E8E93; border-radius:4px; padding:0 10px;
                                           font-family:inherit; font-size:0.84rem; color:var(--bm-navy); background:#FFF; min-width:135px;">
                                @foreach($statuses as $st)
                                    <option value="{{ $st }}" {{ $order->order_status === $st ? 'selected' : '' }}>
                                        {{ $st }}
                                    </option>
                                @endforeach
                            </select>

                            <button type="submit" class="btn-save-status">simpan status</button>
                        </form>
                    </td>
                </tr>
            @empty
                <tr>
                    <td colspan="6" style="text-align:center; padding:20px;">Tidak ada data pesanan untuk filter ini.</td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="bm-pagination">
        @if($orders->previousPageUrl())
            <a href="{{ $orders->previousPageUrl() }}" class="btn-bm-outline">&larr; Sebelumnya</a>
        @else <span></span> @endif
        @if($orders->nextPageUrl())
            <a href="{{ $orders->nextPageUrl() }}" class="btn-bm-outline">Selanjutnya &rarr;</a>
        @endif
    </div>
</div>
@endsection