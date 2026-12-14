@extends('layouts.app')

@section('title', ($customer ? 'Edit Pelanggan' : 'Tambah Pelanggan') . ' — Brazilian Mart')

@section('content')
<div class="page-header">
    <div>
        <h1 class="page-title">{{ $customer ? 'Edit Pelanggan' : 'Tambah Pelanggan Baru' }}</h1>
        <p class="page-subtitle">Nomor telepon otomatis dienkripsi AES-256 ke kolom VARBINARY</p>
    </div>
    <a href="{{ route('customers.index') }}" class="btn-bm-outline">&larr; Kembali</a>
</div>

@if($errors->any())
    <div class="bm-alert-error">{{ $errors->first() }}</div>
@endif

<form action="{{ $customer ? route('customers.update', $customer) : route('customers.store') }}" method="POST" class="surface-box">
    @csrf
    @if($customer) @method('PUT') @endif

    <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px; margin-bottom:18px;">
        <div>
            <label style="display:block; font-weight:600; margin-bottom:6px;">Nama Lengkap</label>
            <input type="text" name="customer_name" class="bm-input" value="{{ old('customer_name', $customer->customer_name ?? '') }}" required>
        </div>
        <div>
            <label style="display:block; font-weight:600; margin-bottom:6px;">Email</label>
            <input type="email" name="customer_email" class="bm-input" value="{{ old('customer_email', $customer->customer_email ?? '') }}" required>
        </div>
    </div>

    <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:20px; margin-bottom:18px;">
        <div>
            <label style="display:block; font-weight:600; margin-bottom:6px;">No. Telepon {{ $customer ? '(Kosongkan jika tetap)' : '' }}</label>
            <input type="text" name="phone" class="bm-input" placeholder="081234567890" {{ $customer ? '' : 'required' }}>
        </div>
        <div>
            <label style="display:block; font-weight:600; margin-bottom:6px;">Provinsi</label>
            <select name="customer_state" class="bm-select" required>
                @foreach($states as $st)
                    <option value="{{ $st }}" {{ old('customer_state', $customer->customer_state ?? '') === $st ? 'selected' : '' }}>{{ $st }}</option>
                @endforeach
            </select>
        </div>
        <div>
            <label style="display:block; font-weight:600; margin-bottom:6px;">Kota / Kabupaten</label>
            <input type="text" name="customer_city" class="bm-input" value="{{ old('customer_city', $customer->customer_city ?? '') }}" required>
        </div>
    </div>

    <div style="display:grid; grid-template-columns:1fr 1fr 1fr 1fr; gap:20px; margin-bottom:24px;">
        <div>
            <label style="display:block; font-weight:600; margin-bottom:6px;">Kode Pos (5 digit)</label>
            <input type="text" maxlength="5" name="customer_zip_code_prefix" class="bm-input"
                   value="{{ old('customer_zip_code_prefix', $customer->customer_zip_code_prefix ?? '60111') }}" required>
        </div>
        <div>
            <label style="display:block; font-weight:600; margin-bottom:6px;">Username</label>
            <input type="text" name="username" class="bm-input"
                   value="{{ old('username', $customer->appUser->username ?? '') }}" {{ $customer ? 'readonly' : 'required' }}>
        </div>
        <div>
            <label style="display:block; font-weight:600; margin-bottom:6px;">Password {{ $customer ? '(Opsional)' : '' }}</label>
            <input type="password" name="password" class="bm-input" {{ $customer ? '' : 'required' }}>
        </div>
        <div>
            <label style="display:block; font-weight:600; margin-bottom:6px;">Status Akun</label>
            <select name="is_active" class="bm-select">
                <option value="1" {{ old('is_active', $customer->appUser->is_active ?? 1) == 1 ? 'selected' : '' }}>Aktif</option>
                <option value="0" {{ old('is_active', $customer->appUser->is_active ?? 1) == 0 ? 'selected' : '' }}>Nonaktif</option>
            </select>
        </div>
    </div>

    <div style="display:flex; gap:12px;">
        <button type="submit" class="btn-bm-green">Simpan Pelanggan</button>
        <a href="{{ route('customers.index') }}" class="btn-bm-outline">Batal</a>
    </div>
</form>
@endsection