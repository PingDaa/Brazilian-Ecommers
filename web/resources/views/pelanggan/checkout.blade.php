@extends('layouts.app')

@section('title', 'Keranjang & Checkout — Brazilian Mart')

@push('styles')
<style>
    .checkout-grid {
        display: grid;
        grid-template-columns: 1.25fr 1fr;
        gap: 28px;
        align-items: start;
    }
    .card-heading-green {
        font-size: 1.25rem;
        font-weight: 700;
        color: var(--bm-green);
        margin-bottom: 14px;
    }
    .cart-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 14px;
        padding: 14px 0;
        border-bottom: 1.5px solid #4A4A4A;
    }
    .cart-row:last-child { border-bottom: none; }
    .qty-box {
        display: inline-flex;
        align-items: center;
        gap: 12px;
    }
    .qty-btn {
        width: 30px;
        height: 30px;
        border: 1.5px solid #4A4A4A;
        border-radius: 8px;
        background: #FFFFFF;
        font-weight: 700;
        cursor: pointer;
    }
    @media (max-width: 820px) { .checkout-grid { grid-template-columns: 1fr; } }
</style>
@endpush

@section('content')
<div class="checkout-grid">
    <div>
        <div class="outline-card">
            <div class="card-heading-green">Tujuan Pengiriman</div>
            @if($customer)
                <p style="margin-bottom:4px;"><strong>Provinsi:</strong> {{ $customer->customer_state }}</p>
                <p style="margin-bottom:4px;"><strong>Kota/Kabupaten:</strong> {{ $customer->customer_city }}</p>
                <p style="margin-bottom:0;"><strong>Kode Pos:</strong> {{ $customer->customer_zip_code_prefix }}</p>
            @endif
        </div>

        <div class="outline-card">
            <div class="card-heading-green">Item Belanja</div>
            @forelse($cartItems as $item)
                <div class="cart-row">
                    <div>
                        <div style="font-weight:700;">{{ $item['product']->product_name }}</div>
                        <div style="font-size:0.85rem;">Harga satuan: Rp {{ number_format($item['product']->price, 0, ',', '.') }}</div>
                    </div>

                    <div class="qty-box">
                        <form action="{{ route('cart.update', $item['product']) }}" method="POST">
                            @csrf
                            <input type="hidden" name="action" value="dec">
                            <button type="submit" class="qty-btn">-</button>
                        </form>
                        <strong>{{ $item['quantity'] }}</strong>
                        <form action="{{ route('cart.update', $item['product']) }}" method="POST">
                            @csrf
                            <input type="hidden" name="action" value="inc">
                            <button type="submit" class="qty-btn">+</button>
                        </form>
                    </div>

                    <div style="font-weight:700;">
                        Rp {{ number_format($item['line_total'], 0, ',', '.') }}
                    </div>
                </div>
            @empty
                <p style="padding: 16px 0;">
                    Keranjang masih kosong. <a href="{{ route('catalog.index') }}" style="color:var(--bm-green); font-weight:600;">Pilih oleh-oleh dulu &rarr;</a>
                </p>
            @endforelse
        </div>
    </div>

    <div class="outline-card">
        <div class="card-heading-green">Pembayaran</div>

        <form action="{{ route('checkout.process') }}" method="POST">
            @csrf
            <div style="margin-bottom: 22px;">
                <label style="display:block; font-weight:700; margin-bottom:8px;">Metode Pembayaran</label>
                <select name="payment_type" class="bm-select" style="border-color:#4A4A4A;" required>
                    @foreach($paymentTypes as $key => $label)
                        <option value="{{ $key }}">{{ $label }}</option>
                    @endforeach
                </select>
            </div>

            @php $shippingTotal = count($cartItems) * 15000; @endphp
            <div style="display:flex; justify-content:space-between; margin-bottom:8px; font-size:0.92rem;">
                <span>Subtotal Produk</span>
                <span>Rp {{ number_format($subtotal, 0, ',', '.') }}</span>
            </div>
            <div style="display:flex; justify-content:space-between; margin-bottom:16px; font-size:0.92rem;">
                <span>Ongkos Kirim</span>
                <span>Rp {{ number_format($shippingTotal, 0, ',', '.') }}</span>
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                <span style="font-weight:700;">Total Bayar</span>
                <span style="font-size:1.35rem; font-weight:700; color:var(--bm-green);">
                    Rp {{ number_format($subtotal + $shippingTotal, 0, ',', '.') }}
                </span>
            </div>

            <button type="submit" class="btn-bm-green" style="width:100%; height:48px; border-radius:16px;"
                    {{ empty($cartItems) ? 'disabled' : '' }}>
                Buat Pesanan &amp; Bayar
            </button>
        </form>
    </div>
</div>
@endsection