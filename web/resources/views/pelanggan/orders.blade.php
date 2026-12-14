@extends('layouts.app')

@section('title', 'Pesanan Saya — Brazilian Mart')

@section('content')
<div class="page-header" style="align-items:center;">
    <h1 class="page-title" style="font-size:1.85rem;">Pesanan Saya</h1>

    <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <a href="{{ route('pelanggan.orders') }}"
           style="text-decoration:none; padding:6px 18px; border-radius:999px; font-size:0.88rem; font-weight:600;
                  background:{{ !request('status') ? 'var(--bm-green)' : 'var(--bm-pill-gray)' }};
                  color:{{ !request('status') ? '#FFF' : 'var(--bm-navy)' }};">Semua</a>

        @foreach(['approved', 'processing', 'shipped', 'delivered', 'canceled'] as $st)
            <a href="{{ route('pelanggan.orders', ['status' => $st]) }}"
               style="text-decoration:none; padding:6px 18px; border-radius:999px; font-size:0.88rem; font-weight:500;
                      background:{{ request('status') === $st ? 'var(--bm-green)' : 'var(--bm-pill-gray)' }};
                      color:{{ request('status') === $st ? '#FFF' : 'var(--bm-navy)' }};">
                {{ ucfirst($st) }}
            </a>
        @endforeach
    </div>
</div>

@forelse($orders as $order)
    <div class="outline-card">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
            <div>
                <span style="font-size:1.15rem; font-weight:700;">ORD-{{ strtoupper(substr($order->order_id, 0, 8)) }}</span>
                <span style="font-size:0.88rem; margin-left:12px;">
                    {{ $order->order_purchase_timestamp }} &bull; {{ $customer->customer_city ?? '' }}, {{ $customer->customer_state ?? '' }}
                </span>
            </div>
            <span class="badge-pill-outline" style="padding:4px 18px; font-size:0.85rem;">
                {{ ucfirst($order->order_status) }}
            </span>
        </div>

        @foreach($order->items as $item)
            <div style="display:flex; justify-content:space-between; margin-bottom:8px; font-size:0.95rem;">
                <span>
                    #{{ $item->order_item_id }} {{ $item->product->product_name ?? 'Produk' }}
                    ({{ $item->quantity }}x @ Rp {{ number_format($item->price, 0, ',', '.') }})
                </span>
                <span>Rp {{ number_format($item->price * $item->quantity, 0, ',', '.') }}</span>
            </div>
        @endforeach

        <hr style="border:none; border-top:1.5px solid #4A4A4A; margin:14px 0;">

        <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="font-weight:700; font-size:1.05rem;">
                Total Pembayaran ({{ strtoupper($order->payment->payment_type ?? '-') }})
            </span>
            <span style="font-weight:700; font-size:1.2rem; color:var(--bm-green);">
                Rp {{ number_format($order->payment->payment_value ?? 0, 0, ',', '.') }}
            </span>
        </div>
    </div>
@empty
    <div class="outline-card" style="text-align:center; padding:32px;">
        Belum ada riwayat pesanan. <a href="{{ route('catalog.index') }}" style="color:var(--bm-green); font-weight:600;">Mulai Belanja &rarr;</a>
    </div>
@endforelse

<div class="bm-pagination">
    @if($orders->previousPageUrl())
        <a href="{{ $orders->previousPageUrl() }}" class="btn-bm-outline">&larr; Sebelumnya</a>
    @else <span></span> @endif
    @if($orders->nextPageUrl())
        <a href="{{ $orders->nextPageUrl() }}" class="btn-bm-outline">Selanjutnya &rarr;</a>
    @endif
</div>
@endsection