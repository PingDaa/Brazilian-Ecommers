@extends('layouts.app')

@section('title', 'Akun Saya — Brazilian Mart')

@section('content')
<div style="max-width: 780px; margin: 0 auto; text-align: center;">
    <h1 class="page-title" style="margin-bottom: 22px;">Akun Saya</h1>

    <div class="outline-card" style="text-align: left; padding: 28px 34px; margin-bottom: 26px;">
        <h2 style="text-align:center; color:var(--bm-green); font-size:1.35rem; font-weight:700; margin-bottom:22px;">
            INFORMASI AKUN
        </h2>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:18px; font-size:0.96rem;">
            <div>
                <div style="font-size:0.82rem; opacity:0.75;">Nama Lengkap</div>
                <div style="font-weight:700;">{{ $customer->customer_name ?? '-' }}</div>
            </div>
            <div>
                <div style="font-size:0.82rem; opacity:0.75;">Username</div>
                <div style="font-weight:700;">{{ $user->username }}</div>
            </div>
            <div>
                <div style="font-size:0.82rem; opacity:0.75;">Email</div>
                <div style="font-weight:700;">{{ $customer->customer_email ?? '-' }}</div>
            </div>
            <div>
                <div style="font-size:0.82rem; opacity:0.75;">No. Telepon (Terdekripsi)</div>
                <div style="font-weight:700;">{{ $customer->decrypted_phone ?? '-' }}</div>
            </div>
            <div>
                <div style="font-size:0.82rem; opacity:0.75;">Provinsi &amp; Kota</div>
                <div style="font-weight:700;">{{ $customer->customer_city ?? '-' }}, {{ $customer->customer_state ?? '-' }}</div>
            </div>
            <div>
                <div style="font-size:0.82rem; opacity:0.75;">Kode Pos</div>
                <div style="font-weight:700;">{{ $customer->customer_zip_code_prefix ?? '-' }}</div>
            </div>
        </div>
    </div>

    <div style="max-width: 480px; margin: 0 auto; display: flex; flex-direction: column; gap: 14px;">
        <form action="{{ route('logout') }}" method="POST">
            @csrf
            <button type="submit"
                    style="width:100%; height:48px; border:none; border-radius:16px; background-color:var(--bm-pill-gray);
                           color:var(--bm-navy); font-family:inherit; font-size:1.05rem; font-weight:500; cursor:pointer;">
                Keluar
            </button>
        </form>

        <form action="{{ route('pelanggan.delete') }}" method="POST"
              onsubmit="return confirm('Yakin ingin menghapus/menutup akun Anda?');">
            @csrf
            @method('DELETE')
            <button type="submit"
                    style="width:100%; height:48px; border:none; border-radius:16px; background-color:var(--bm-red-soft);
                           color:var(--bm-navy); font-family:inherit; font-size:1.05rem; font-weight:700; cursor:pointer;">
                Hapus Akun
            </button>
        </form>
    </div>
</div>
@endsection