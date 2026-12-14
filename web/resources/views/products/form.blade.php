@extends('layouts.app')

@section('title', ($product ? 'Edit Produk' : 'Tambah Produk') . ' — Brazilian Mart')

@section('content')
<div class="page-header">
    <div>
        <h1 class="page-title">{{ $product ? 'Edit Produk' : 'Tambah Produk Baru' }}</h1>
        <p class="page-subtitle">Lengkapi detail produk dan dimensi pengiriman (tanpa foto produk)</p>
    </div>
    <a href="{{ route('products.index') }}" class="btn-bm-outline">&larr; Kembali</a>
</div>

@if($errors->any())
    <div class="bm-alert-error">{{ $errors->first() }}</div>
@endif

<form action="{{ $product ? route('products.update', $product) : route('products.store') }}" method="POST" class="surface-box">
    @csrf
    @if($product) @method('PUT') @endif

    <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 20px; margin-bottom: 18px;">
        <div>
            <label style="display:block; font-weight:600; margin-bottom:6px;">Nama Produk</label>
            <input type="text" name="product_name" class="bm-input"
                   value="{{ old('product_name', $product->product_name ?? '') }}" required>
        </div>
        <div>
            <label style="display:block; font-weight:600; margin-bottom:6px;">Kategori</label>
            <select name="product_category_name" class="bm-select" required>
                @foreach($categories as $cat)
                    <option value="{{ $cat }}" {{ old('product_category_name', $product->product_category_name ?? '') === $cat ? 'selected' : '' }}>
                        {{ ucfirst($cat) }}
                    </option>
                @endforeach
            </select>
        </div>
    </div>

    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 18px;">
        <div>
            <label style="display:block; font-weight:600; margin-bottom:6px;">Harga (Rp)</label>
            <input type="number" step="0.01" min="0" name="price" class="bm-input"
                   value="{{ old('price', $product->price ?? '') }}" required>
        </div>
        <div>
            <label style="display:block; font-weight:600; margin-bottom:6px;">Stok (unit)</label>
            <input type="number" min="0" name="stock" class="bm-input"
                   value="{{ old('stock', $product->stock ?? 0) }}" required>
        </div>
        <div>
            <label style="display:block; font-weight:600; margin-bottom:6px;">Panjang Deskripsi (karakter)</label>
            <input type="number" min="0" name="product_description_length" class="bm-input"
                   value="{{ old('product_description_length', $product->product_description_length ?? 120) }}">
        </div>
    </div>

    <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 24px;">
        <div>
            <label style="display:block; font-weight:600; margin-bottom:6px;">Berat (gram)</label>
            <input type="number" min="1" name="product_weight_g" class="bm-input"
                   value="{{ old('product_weight_g', $product->product_weight_g ?? 250) }}" required>
        </div>
        <div>
            <label style="display:block; font-weight:600; margin-bottom:6px;">Panjang (cm)</label>
            <input type="number" min="1" name="product_length_cm" class="bm-input"
                   value="{{ old('product_length_cm', $product->product_length_cm ?? 20) }}" required>
        </div>
        <div>
            <label style="display:block; font-weight:600; margin-bottom:6px;">Tinggi (cm)</label>
            <input type="number" min="1" name="product_height_cm" class="bm-input"
                   value="{{ old('product_height_cm', $product->product_height_cm ?? 10) }}" required>
        </div>
        <div>
            <label style="display:block; font-weight:600; margin-bottom:6px;">Lebar (cm)</label>
            <input type="number" min="1" name="product_width_cm" class="bm-input"
                   value="{{ old('product_width_cm', $product->product_width_cm ?? 15) }}" required>
        </div>
    </div>

    <div style="display: flex; gap: 12px;">
        <button type="submit" class="btn-bm-green">Simpan Produk</button>
        <a href="{{ route('products.index') }}" class="btn-bm-outline">Batal</a>
    </div>
</form>
@endsection