@extends('layouts.app')

@section('title', 'Kelola Pelanggan — Brazilian Mart')

@section('content')
<div class="page-header">
    <div>
        <h1 class="page-title">Kelola Pelanggan &amp; User</h1>
        <p class="page-subtitle">Manajemen data pelanggan Pulau Jawa, enkripsi telepon, dan status akun</p>
    </div>
    <a href="{{ route('customers.create') }}" class="btn-bm-green">+ Tambah Pelanggan</a>
</div>

<form action="{{ route('customers.index') }}" method="GET" class="surface-box">
    <div style="display: grid; grid-template-columns: 1.4fr 1.2fr auto; gap: 18px; align-items: end;">
        <div>
            <label style="display:block; font-weight:700; margin-bottom:6px; padding-left:8px;">Cari Nama / Email</label>
            <input type="text" name="search" value="{{ request('search') }}" class="bm-input" placeholder="Ketik nama atau email...">
        </div>
        <div>
            <label style="display:block; font-weight:700; margin-bottom:6px; padding-left:8px;">Filter Provinsi</label>
            <select name="state" class="bm-select" onchange="this.form.submit()">
                <option value="">Semua Provinsi (Pulau Jawa)</option>
                @foreach($states as $st)
                    <option value="{{ $st }}" {{ request('state') === $st ? 'selected' : '' }}>{{ $st }}</option>
                @endforeach
            </select>
        </div>
        <div style="display:flex; gap:10px;">
            <button type="submit" class="btn-bm-green" style="border-radius:999px; height:44px;">Cari</button>
            <a href="{{ route('customers.index') }}" class="btn-bm-outline" style="height:44px;">&#8635; Reset</a>
        </div>
    </div>
</form>

<div class="bm-table-wrap">
    <div class="bm-table-title">Daftar Pelanggan (<span style="color: #D32F2F;">customers &amp; app_users</span>)</div>
    <table class="bm-table">
        <thead>
            <tr>
                <th>Nama Pelanggan</th>
                <th>Email &amp; Username</th>
                <th>No. Telepon</th>
                <th>Wilayah</th>
                <th>Status Akun</th>
                <th>Aksi</th>
            </tr>
        </thead>
        <tbody>
            @forelse($customers as $cust)
                <tr>
                    <td style="font-weight: 600;">{{ $cust->customer_name }}</td>
                    <td>
                        <div>{{ $cust->customer_email }}</div>
                        <div style="font-size:0.8rem; opacity:0.8;">@ {{ $cust->appUser->username ?? '-' }}</div>
                    </td>
                    <td>{{ $cust->decrypted_phone }}</td>
                    <td>{{ $cust->customer_city }}, {{ $cust->customer_state }} ({{ $cust->customer_zip_code_prefix }})</td>
                    <td>
                        @if(($cust->appUser->is_active ?? 0) == 1)
                            <span class="badge-pill-outline" style="border-color:#009944; color:#009944;">AKTIF</span>
                        @else
                            <span class="badge-pill-outline" style="border-color:#D32F2F; color:#D32F2F;">NONAKTIF</span>
                        @endif
                    </td>
                    <td>
                        <div class="action-group">
                            <a href="{{ route('customers.edit', $cust) }}">Edit</a>
                            <span class="divider"></span>
                            <form action="{{ route('customers.destroy', $cust) }}" method="POST"
                                  onsubmit="return confirm('Hapus pelanggan {{ $cust->customer_name }}?');" style="margin:0;">
                                @csrf
                                @method('DELETE')
                                <button type="submit">Hapus</button>
                            </form>
                        </div>
                    </td>
                </tr>
            @empty
                <tr>
                    <td colspan="6" style="text-align:center; padding:20px;">Data pelanggan tidak ditemukan.</td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="bm-pagination">
        @if($customers->previousPageUrl())
            <a href="{{ $customers->previousPageUrl() }}" class="btn-bm-outline">&larr; Sebelumnya</a>
        @else <span></span> @endif
        @if($customers->nextPageUrl())
            <a href="{{ $customers->nextPageUrl() }}" class="btn-bm-outline">Selanjutnya &rarr;</a>
        @endif
    </div>
</div>
@endsection