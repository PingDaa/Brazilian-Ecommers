@extends('layouts.app')

@section('title', 'Pencarian & Filter Order Item — Brazilian Mart')

@push('styles')
<style>
    .oi-filter-grid {
        display: grid;
        grid-template-columns: 1fr 1fr 1fr 1.15fr;
        gap: 18px;
        align-items: stretch;
    }
    .oi-filter-box {
        background-color: #D5DCE2;
        border-radius: 18px;
        padding: 14px 16px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 12px;
    }
    .oi-filter-box label {
        font-weight: 700;
        font-size: 0.92rem;
        text-align: center;
        color: var(--bm-navy);
    }
    .oi-filter-input {
        width: 100%;
        height: 40px;
        border: 1px solid #6B7280;
        border-radius: 999px;
        background-color: #CED5DC;
        padding: 0 14px;
        font-family: inherit;
        font-size: 0.82rem;
        text-align: center;
        color: var(--bm-navy);
        outline: none;
    }
    .oi-filter-input:focus {
        background-color: #FFFFFF;
        border-color: var(--bm-green);
    }
    .oi-right-panel {
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 12px;
    }
    .total-rows-pill {
        border: 1.5px solid #222;
        border-radius: 999px;
        padding: 8px 16px;
        text-align: center;
        font-weight: 700;
        font-size: 0.95rem;
        background-color: #E5E8EC;
    }
    .oi-action-pair {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
    }
    .btn-oi-filter {
        height: 40px;
        border: 1.5px solid #222;
        border-radius: 999px;
        background-color: #CED5DC;
        font-family: inherit;
        font-weight: 700;
        font-size: 0.9rem;
        color: var(--bm-navy);
        cursor: pointer;
    }
    .btn-oi-filter:hover {
        background-color: var(--bm-green);
        border-color: var(--bm-green);
        color: #FFFFFF;
    }
    .btn-oi-reset {
        height: 40px;
        border: 1px solid #9CA3AF;
        border-radius: 999px;
        background-color: #E5E8EC;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        text-decoration: none;
        font-weight: 600;
        font-size: 0.9rem;
        color: #6B7280;
    }
    .page-badge-mini {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        border: 1px solid #4A4A4A;
        border-radius: 8px;
        padding: 4px 10px;
        font-size: 0.72rem;
        background: #FFFFFF;
    }
    @media (max-width: 960px) {
        .oi-filter-grid { grid-template-columns: 1fr 1fr; }
    }
    @media (max-width: 560px) {
        .oi-filter-grid { grid-template-columns: 1fr; }
    }
</style>
@endpush

@section('content')
<div class="page-header">
    <h1 class="page-title">Pencarian &amp; Filter Order_Item</h1>
</div>

<form action="{{ route('order-items.index') }}" method="GET" class="surface-box">
    <div class="oi-filter-grid">
        <div class="oi-filter-box">
            <label for="search">Order ID / Product ID</label>
            <input type="text" id="search" name="search" value="{{ request('search') }}"
                   class="oi-filter-input" placeholder="cont. order_id atau nama produk">
        </div>

        <div class="oi-filter-box">
            <label for="min_price">Harga Minimal Barang</label>
            <input type="number" id="min_price" name="min_price" value="{{ request('min_price') }}"
                   class="oi-filter-input" placeholder="cont. 8000">
        </div>

        <div class="oi-filter-box">
            <label for="max_price">Harga Maksimal Barang</label>
            <input type="number" id="max_price" name="max_price" value="{{ request('max_price') }}"
                   class="oi-filter-input" placeholder="cont. 150000">
        </div>

        <div class="oi-right-panel">
            <div class="total-rows-pill">
                Total Baris: {{ number_format($totalRows, 0, ',', '.') }}
            </div>
            <div class="oi-action-pair">
                <button type="submit" class="btn-oi-filter">Filter</button>
                <a href="{{ route('order-items.index') }}" class="btn-oi-reset">Reset</a>
            </div>
        </div>
    </div>
</form>

<div class="surface-box" style="overflow-x: auto;">
    <div style="display:flex; justify-content:flex-end; margin-bottom:12px;">
        <div class="page-badge-mini">
            <span>Tampilkan Halaman</span>
            <strong style="border:1px solid #4A4A4A; border-radius:4px; padding:1px 7px;">
                {{ $items->currentPage() }}
            </strong>
        </div>
    </div>

    <table class="op-clean-table">
        <thead>
            <tr>
                <th>order_id (PK, FK)</th>
                <th>order_item_id (PK)</th>
                <th>product_id (FK)</th>
                <th>Produk</th>
                <th>quantity</th>
                <th>unit_price</th>
                <th>Subtotal</th>
            </tr>
        </thead>
        <tbody>
            @forelse($items as $row)
                <tr>
                    <td><code>{{ substr($row->order_id, 0, 14) }}...</code></td>
                    <td>{{ $row->order_item_id }}</td>
                    <td><code>{{ substr($row->product_id, 0, 12) }}...</code></td>
                    <td>{{ $row->product_name }}</td>
                    <td>{{ $row->quantity }}</td>
                    <td>Rp {{ number_format($row->price, 0, ',', '.') }}</td>
                    <td style="font-weight:600;">Rp {{ number_format($row->price * $row->quantity, 0, ',', '.') }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="7" style="text-align:center; padding:20px;">Data order_items tidak ditemukan.</td>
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