@extends('layouts.app')

@section('title', 'Katalog Oleh-Oleh Brazil — Brazilian Mart')

@push('styles')
<style>
    .catalog-filter-card {
        border: 1.5px solid #4A4A4A;
        border-radius: 22px;
        padding: 20px 26px;
        margin-bottom: 28px;
    }
    .catalog-top-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        flex-wrap: wrap;
        margin-bottom: 16px;
    }
    .pill-tabs {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
    }
    .pill-cat {
        text-decoration: none;
        background-color: var(--bm-pill-gray);
        color: var(--bm-navy);
        font-weight: 500;
        font-size: 0.9rem;
        padding: 6px 20px;
        border-radius: 999px;
    }
    .pill-cat.active {
        background-color: var(--bm-green);
        color: #FFFFFF;
        font-weight: 600;
    }
    .product-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 22px;
    }
    .product-card {
        border: 1.5px solid #4A4A4A;
        border-radius: 22px;
        padding: 18px 20px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        background: #FFFFFF;
    }
    .cat-badge {
        display: inline-block;
        border: 1.5px solid #4A4A4A;
        border-radius: 999px;
        padding: 2px 14px;
        font-size: 0.78rem;
        font-weight: 500;
        margin-bottom: 12px;
        align-self: flex-start;
    }
    .prod-name {
        font-size: 1rem;
        font-weight: 700;
        color: var(--bm-navy);
        line-height: 1.3;
        margin-bottom: 6px;
    }
    .prod-meta {
        font-size: 0.8rem;
        color: #555;
        margin-bottom: 12px;
    }
    .prod-divider {
        border: none;
        border-top: 1.5px solid #4A4A4A;
        margin: 10px 0 12px;
    }
    .prod-price {
        font-size: 1.05rem;
        font-weight: 700;
        color: var(--bm-navy);
        margin-bottom: 12px;
    }
    .btn-cart-pill {
        width: 100%;
        border: none;
        border-radius: 999px;
        padding: 8px 14px;
        background-color: var(--bm-green);
        color: #FFFFFF;
        font-family: inherit;
        font-size: 0.88rem;
        font-weight: 500;
        cursor: pointer;
    }
    .btn-cart-pill:hover { background-color: var(--bm-green-hover); }
    .btn-out-stock {
        width: 100%;
        border: none;
        border-radius: 999px;
        padding: 8px 14px;
        background-color: var(--bm-red-soft);
        color: #FFFFFF;
        font-family: inherit;
        font-size: 0.88rem;
        font-weight: 500;
        cursor: not-allowed;
    }
    @media (max-width: 1024px) { .product-grid { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 560px) { .product-grid { grid-template-columns: 1fr; } }
</style>
@endpush

@section('content')
<div class="catalog-filter-card">
    <div class="catalog-top-row">
        <h1 class="page-title" style="font-size: 1.85rem;">Katalog Oleh-oleh Brazil</h1>
        <form action="{{ route('catalog.index') }}" method="GET" style="width: 100%; max-width: 420px;">
            @if(request('category'))
                <input type="hidden" name="category" value="{{ request('category') }}">
            @endif
            <input type="text" name="search" value="{{ request('search') }}"
                   class="bm-input" style="height: 40px; border-color: #4A4A4A;"
                   placeholder="&#128269; Cari oleh-oleh...">
        </form>
    </div>

    <div class="pill-tabs">
        <a href="{{ route('catalog.index', ['search' => request('search')]) }}"
           class="pill-cat {{ !request('category') ? 'active' : '' }}">Semua</a>
        @foreach($categories as $cat)
            <a href="{{ route('catalog.index', ['category' => $cat, 'search' => request('search')]) }}"
               class="pill-cat {{ request('category') === $cat ? 'active' : '' }}">
                {{ ucfirst($cat) }}
            </a>
        @endforeach
    </div>
</div>

<div class="product-grid">
    @forelse($products as $product)
        @php $inCartQty = $cart[$product->product_id] ?? 0; @endphp
        <div class="product-card">
            <div>
                <span class="cat-badge">{{ ucfirst($product->product_category_name) }}</span>
                <div class="prod-name">{{ $product->product_name }}</div>
                <div class="prod-meta">Berat: {{ $product->product_weight_g }}g &bull; Stok: {{ $product->stock }}</div>
            </div>

            <div>
                <hr class="prod-divider">
                <div class="prod-price">Rp {{ number_format($product->price, 0, ',', '.') }}</div>

                @if($product->stock > 0)
                    <form action="{{ route('cart.add', $product) }}" method="POST">
                        @csrf
                        <button type="submit" class="btn-cart-pill">
                            + Keranjang {{ $inCartQty > 0 ? "({$inCartQty}x)" : '' }}
                        </button>
                    </form>
                @else
                    <button type="button" class="btn-out-stock" disabled>Stok Habis</button>
                @endif
            </div>
        </div>
    @empty
        <p>Produk tidak ditemukan.</p>
    @endforelse
</div>

<div class="bm-pagination">
    @if($products->previousPageUrl())
        <a href="{{ $products->previousPageUrl() }}" class="btn-bm-outline">&larr; Sebelumnya</a>
    @else <span></span> @endif
    @if($products->nextPageUrl())
        <a href="{{ $products->nextPageUrl() }}" class="btn-bm-outline">Selanjutnya &rarr;</a>
    @endif
</div>
@endsection