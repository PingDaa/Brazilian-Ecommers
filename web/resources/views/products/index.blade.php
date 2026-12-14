@extends('layouts.app')

@section('title', 'Kelola Produk — Brazilian Mart')

@section('content')
@php $user = Auth::user(); @endphp

@if($user->isOperator())
    <div class="page-header">
        <h1 class="page-title">Kelola Produk</h1>
    </div>

    <div class="surface-box" style="overflow-x: auto;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px; margin-bottom:18px;">
            <div>
                <div style="font-weight: 700; font-size: 1.05rem;">Daftar Katalog Produk</div>
                <div style="font-size: 0.78rem; opacity: 0.8;">Kelola stok dan harga produk (tabel <code>products</code>)</div>
            </div>

            <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
                <form action="{{ route('products.index') }}" method="GET" style="display:flex; gap:8px;">
                    <input type="text" name="search" value="{{ request('search') }}"
                           class="bm-input" style="height:38px; width:220px; border-color:#4A4A4A;"
                           placeholder="Cari produk...">
                    @if(request('search'))
                        <a href="{{ route('products.index') }}" class="btn-bm-outline" style="height:38px; padding:0 14px;">Reset</a>
                    @endif
                </form>

                <a href="{{ route('products.create') }}" class="btn-bm-outline" style="border-color:#4A4A4A; font-weight:600;">
                    + Produk
                </a>
            </div>
        </div>

        <table class="op-clean-table">
            <thead>
                <tr>
                    <th style="width:60px; text-align:right;">No.</th>
                    <th>Product ID</th>
                    <th>Product Name</th>
                    <th>Product Category</th>
                    <th style="text-align:right;">Price</th>
                    <th style="text-align:right;">Stock</th>
                    <th style="text-align:center;">Aksi</th>
                </tr>
            </thead>
            <tbody>
                @forelse($products as $idx => $product)
                    <tr>
                        <td style="text-align:right;">{{ ($products->currentPage() - 1) * $products->perPage() + $idx + 1 }}</td>
                        <td><code>{{ substr($product->product_id, 0, 12) }}...</code></td>
                        <td style="font-weight:500;">{{ $product->product_name }}</td>
                        <td>{{ $product->product_category_name }}</td>
                        <td style="text-align:right;">Rp {{ number_format($product->price, 0, ',', '.') }}</td>
                        <td style="text-align:right; font-weight:600; color:{{ $product->stock <= 10 ? '#D32F2F' : 'inherit' }};">
                            {{ $product->stock }}
                        </td>
                        <td style="text-align:center;">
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
                        <td colspan="7" style="text-align:center; padding:20px;">Data produk tidak ditemukan.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>

        <div class="bm-pagination">
            @if($products->previousPageUrl())
                <a href="{{ $products->previousPageUrl() }}" class="btn-bm-outline">&larr; Sebelumnya</a>
            @else <span></span> @endif
            @if($products->nextPageUrl())
                <a href="{{ $products->nextPageUrl() }}" class="btn-bm-outline">Selanjutnya &rarr;</a>
            @endif
        </div>
    </div>

@else
    <div class="page-header">
        <div>
            <h1 class="page-title">Manajemen Produk</h1>
            <p class="page-subtitle">Kelola katalog produk, harga, stok, dan dimensi pengiriman</p>
        </div>
        <a href="{{ route('products.create') }}" class="btn-bm-green">+ Tambah Produk</a>
    </div>

    <form action="{{ route('products.index') }}" method="GET" class="surface-box">
        <div style="display: grid; grid-template-columns: 1.4fr 1.2fr auto; gap: 18px; align-items: end;">
            <div>
                <label style="display:block; font-weight:700; font-size:0.92rem; margin-bottom:6px; padding-left:8px;">Pencarian Produk</label>
                <input type="text" name="search" value="{{ request('search') }}" class="bm-input" placeholder="Cari nama produk...">
            </div>
            <div>
                <label style="display:block; font-weight:700; font-size:0.92rem; margin-bottom:6px; padding-left:8px;">Filter Kategori</label>
                <select name="category" class="bm-select" onchange="this.form.submit()">
                    <option value="">Semua Kategori</option>
                    @foreach($categories as $cat)
                        <option value="{{ $cat }}" {{ request('category') === $cat ? 'selected' : '' }}>{{ ucfirst($cat) }}</option>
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
            @else <span></span> @endif
            @if($products->nextPageUrl())
                <a href="{{ $products->nextPageUrl() }}" class="btn-bm-outline">Selanjutnya &rarr;</a>
            @endif
        </div>
    </div>
@endif
@endsection