@extends('layouts.app')

@section('title', 'Manajemen Produk — Brazilian Mart')

@push('styles')
<style>
    .filter-bar-3 {
        display: grid;
        grid-template-columns: 1.4fr 1.2fr auto;
        gap: 18px;
        align-items: end;
    }
    .filter-label {
        display: block;
        font-weight: 700;
        font-size: 0.92rem;
        margin-bottom: 6px;
        padding-left: 8px;
    }
    @media (max-width: 768px) {
        .filter-bar-3 { grid-template-columns: 1fr; }
    }
</style>
@endpush

@section('content')
<div class="page-header">
    <div>
        <h1 class="page-title">Manajemen Produk</h1>
        <p class="page-subtitle">Kelola katalog produk, harga, stok, dan dimensi pengiriman</p>
    </div>
    <a href="{{ route('products.create') }}" class="btn-bm-green">+ Tambah Produk</a>
</div>

<form action="{{ route('products.index') }}" method="GET" class="surface-box">
    <div class="filter-bar-3">
        <div>
            <label class="filter-label" for="search">Pencarian Produk</label>
            <input type="text" id="search" name="search" value="{{ request('search') }}"
                   class="bm-input" placeholder="Cari nama produk...">
        </div>
        <div>
            <label class="filter-label" for="category">Filter Kategori</label>
            <select id="category" name="category" class="bm-select" onchange="this.form.submit()">
                <option value="">Semua Kategori</option>
                @foreach($categories as $cat)
                    <option value="{{ $cat }}" {{ request('category') === $cat ? 'selected' : '' }}>
                        {{ ucfirst($cat) }}
                    </option>
                @endforeach
            </select>
        </div>
        <div style="display: flex; gap: 10px;">
            <button type="submit" class="btn-bm-green" style="border-radius: 999px; height: 44px;">Cari</button>
            <a href="{{ route('products.index') }}" class="btn-bm-outline" style="height: 44px;">&#8635; Reset</a>
        </div>
    </div>
</form>

<div class="bm-table-wrap">
    <div class="bm-table-title">Daftar Katalog Produk (<span style="color: #D32F2F;">products</span>)</div>
    <table class="bm-table">
        <thead>
            <tr>
                <th>Nama Produk</th>
                <th>Kategori</th>
                <th>Harga</th>
                <th>Stok</th>
                <th>Berat &amp; Dimensi</th>
                <th>Aksi</th>
            </tr>
        </thead>
        <tbody>
            @forelse($products as $product)
                <tr>
                    <td>
                        <div style="font-weight: 600;">{{ $product->product_name }}</div>
                        <div style="font-size: 0.78rem; opacity: 0.8;">{{ substr($product->product_id, 0, 13) }}...</div>
                    </td>
                    <td>{{ ucfirst($product->product_category_name) }}</td>
                    <td>Rp {{ number_format($product->price, 2, ',', '.') }}</td>
                    <td>{{ $product->stock }} unit</td>
                    <td>
                        {{ $product->product_weight_g }}g
                        <span style="font-size: 0.78rem; opacity: 0.8;">
                            ({{ $product->product_length_cm }}×{{ $product->product_height_cm }}×{{ $product->product_width_cm }} cm)
                        </span>
                    </td>
                    <td>
                        <div class="action-group">
                            <a href="{{ route('products.edit', $product) }}">Edit</a>
                            <span class="divider"></span>
                            <form action="{{ route('products.destroy', $product) }}" method="POST"
                                  onsubmit="return confirm('Hapus produk {{ $product->product_name }}?');" style="margin:0;">
                                @csrf
                                @method('DELETE')
                                <button type="submit">Hapus</button>
                            </form>
                        </div>
                    </td>
                </tr>
            @empty
                <tr>
                    <td colspan="6" style="text-align: center; padding: 20px;">Data produk tidak ditemukan.</td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="bm-pagination">
        @if($products->previousPageUrl())
            <a href="{{ $products->previousPageUrl() }}" class="btn-bm-outline">&larr; Sebelumnya</a>
        @else
            <span></span>
        @endif
        @if($products->nextPageUrl())
            <a href="{{ $products->nextPageUrl() }}" class="btn-bm-outline">Selanjutnya &rarr;</a>
        @endif
    </div>
</div>
@endsection