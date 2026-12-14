@extends('layouts.app')

@section('title', 'Data Pesanan & Item Transaksi — Brazilian Mart')

@section('content')
<div class="page-header">
    <div>
        <h1 class="page-title">Data Pesanan &amp; Item Transaksi</h1>
        <p class="page-subtitle">Eksplorasi cepat 1.000.000 data detail pesanan &amp; pembaruan status pengiriman</p>
    </div>
</div>

<form action="{{ route('orders.index') }}" method="GET" class="surface-box">
    <div style="display:grid; grid-template-columns:1.5fr 1fr 1fr auto; gap:16px; align-items:end;">
        <div>
            <label style="display:block; font-weight:700; margin-bottom:6px; padding-left:8px;">Order ID / Produk / Pelanggan</label>
            <input type="text" name="search" value="{{ request('search') }}" class="bm-input" placeholder="Cari order id atau nama...">
        </div>
        <div>
            <label style="display:block; font-weight:700; margin-bottom:6px; padding-left:8px;">Status Pesanan</label>
            <select name="status" class="bm-select">
                <option value="">Semua Status</option>
                @foreach($statuses as $st)
                    <option value="{{ $st }}" {{ request('status') === $st ? 'selected' : '' }}>{{ ucfirst($st) }}</option>
                @endforeach
            </select>
        </div>
        <div>
            <label style="display:block; font-weight:700; margin-bottom:6px; padding-left:8px;">Dari Tanggal</label>
            <input type="date" name="date_from" value="{{ request('date_from') }}" class="bm-input">
        </div>
        <div style="display:flex; gap:10px;">
            <button type="submit" class="btn-bm-green" style="border-radius:999px; height:44px;">Filter</button>
            <a href="{{ route('orders.index') }}" class="btn-bm-outline" style="height:44px;">&#8635; Reset</a>
        </div>
    </div>
</form>

<div class="bm-table-wrap">
    <div class="bm-table-title">Daftar Detail Item Pesanan (<span style="color:#D32F2F;">orders &amp; order_items</span>)</div>
    <table class="bm-table">
        <thead>
            <tr>
                <th>Order ID &amp; Waktu</th>
                <th>Pelanggan</th>
                <th>Produk</th>
                <th>Qty &amp; Harga</th>
                <th>Status</th>
                <th>Ubah Status</th>
            </tr>
        </thead>
        <tbody>
            @forelse($items as $row)
                <tr>
                    <td>
                        <div style="font-weight:600;">{{ substr($row->order_id, 0, 12) }}...</div>
                        <div style="font-size:0.78rem;">{{ $row->order_purchase_timestamp }}</div>
                    </td>
                    <td>
                        <div>{{ $row->customer_name }}</div>
                        <div style="font-size:0.78rem;">{{ $row->customer_city }}</div>
                    </td>
                    <td>{{ $row->product_name }}</td>
                    <td>
                        <div>{{ $row->quantity }}x @ Rp {{ number_format($row->price, 0, ',', '.') }}</div>
                        <div style="font-size:0.78rem;">Ongkir: Rp {{ number_format($row->freight_value, 0, ',', '.') }}</div>
                    </td>
                    <td><span class="badge-pill-outline">{{ ucfirst($row->order_status) }}</span></td>
                    <td>
                        <form action="{{ route('orders.status', $row->order_id) }}" method="POST" style="display:flex; gap:6px; align-items:center;">
                            @csrf
                            @method('PATCH')
                            <select name="order_status" class="bm-select" style="height:34px; font-size:0.82rem; padding:0 12px;">
                                @foreach($statuses as $st)
                                    <option value="{{ $st }}" {{ $row->order_status === $st ? 'selected' : '' }}>{{ ucfirst($st) }}</option>
                                @endforeach
                            </select>
                            <button type="submit" class="btn-bm-green" style="padding:6px 12px; font-size:0.8rem; border-radius:999px;">Simpan</button>
                        </form>
                    </td>
                </tr>
            @empty
                <tr>
                    <td colspan="6" style="text-align:center; padding:20px;">Data pesanan tidak ditemukan.</td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="bm-pagination">
        @if($items->previousPageUrl())
            <a href="{{ $items->previousPageUrl() }}" class="btn-bm-outline">&larr; Sebelumnya</a>
        @else <span></span> @endif
        @if($items->nextPageUrl())
            <a href="{{ $items->nextPageUrl() }}" class="btn-bm-outline">Selanjutnya &rarr;</a>
        @endif
    </div>
</div>
@endsection