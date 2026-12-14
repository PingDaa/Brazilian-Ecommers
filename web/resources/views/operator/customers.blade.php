@extends('layouts.app')

@section('title', 'Pelanggan & View v_customers_public — Brazilian Mart')

@section('content')
<div class="page-header">
    <h1 class="page-title">Pelanggan &amp; View v_customer_public</h1>
</div>

<div class="surface-box" style="overflow-x: auto;">
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px; margin-bottom:18px;">
        <form action="{{ route('operator.customers') }}" method="GET" style="display:flex; gap:8px;">
            <input type="text" name="search" value="{{ request('search') }}"
                   class="bm-input" style="height:38px; width:240px; border-color:#4A4A4A;"
                   placeholder="Cari nama / kota pelanggan...">
            @if(request('search'))
                <a href="{{ route('operator.customers') }}" class="btn-bm-outline" style="height:38px; padding:0 14px;">Reset</a>
            @endif
        </form>

        <a href="{{ route('operator.customers', ['test_rbac' => 1]) }}"
           style="display:inline-flex; align-items:center; justify-content:center; padding:10px 22px;
                  border:1.5px solid #222; border-radius:16px; background-color:#E5E8EC;
                  color:var(--bm-navy); font-weight:600; font-size:0.95rem; text-decoration:none;">
            Uji Query SELECT customers (Test RBAC)
        </a>
    </div>

    @if($rbacResult)
        <div class="bm-alert-success" style="margin-bottom:18px;">
            <strong>[Hasil Uji RBAC &amp; VIEW: {{ $rbacResult['status'] }}]</strong> {{ $rbacResult['message'] }}
        </div>
    @endif

    <table class="op-clean-table">
        <thead>
            <tr>
                <th>customer_id</th>
                <th>customer_name</th>
                <th>phone_encrypted (VIEW HIDDEN)</th>
                <th>customer_city</th>
                <th>customer_state</th>
                <th>Linked app_users</th>
            </tr>
        </thead>
        <tbody>
            @forelse($customers as $cust)
                <tr>
                    <td><code>{{ substr($cust->customer_id, 0, 13) }}...</code></td>
                    <td style="font-weight:500;">{{ $cust->customer_name }}</td>
                    <td style="color:#6B7280; font-family:monospace; font-size:0.82rem;">
                        [HIDDEN BY v_customers_public]
                    </td>
                    <td>{{ $cust->customer_city }}</td>
                    <td>{{ $cust->customer_state }}</td>
                    <td>
                        @if($cust->user_id)
                            USR-{{ str_pad($cust->user_id, 3, '0', STR_PAD_LEFT) }} ({{ $cust->username }}) &#9989;
                        @else
                            -
                        @endif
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