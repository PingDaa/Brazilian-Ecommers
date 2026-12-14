@extends('layouts.app')

@section('title', 'Laporan Penjualan per Bulan — Brazilian Mart')

@section('content')
<div class="page-header">
    <div>
        <h1 class="page-title">Laporan Penjualan per Bulan</h1>
        <p class="page-subtitle">Rekapitulasi omzet bulanan dan performa kategori produk (Khusus Admin)</p>
    </div>

    <form action="{{ route('reports.index') }}" method="GET" style="display:flex; gap:10px; align-items:center;">
        <select name="year" class="bm-select" style="width: 180px;" onchange="this.form.submit()">
            <option value="">Semua Tahun</option>
            @foreach([2026, 2025, 2024, 2023] as $yr)
                <option value="{{ $yr }}" {{ (string)$selectedYear === (string)$yr ? 'selected' : '' }}>Tahun {{ $yr }}</option>
            @endforeach
        </select>
    </form>
</div>

<div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:20px; margin-bottom:26px;">
    <div class="surface-box" style="margin-bottom:0;">
        <div style="font-size:0.95rem; font-weight:500;">Total Pendapatan (Periode Tampil)</div>
        <div style="font-size:1.75rem; font-weight:700; color:var(--bm-green); margin-top:6px;">
            Rp {{ number_format($totalRevenue, 0, ',', '.') }}
        </div>
    </div>
    <div class="surface-box" style="margin-bottom:0;">
        <div style="font-size:0.95rem; font-weight:500;">Total Transaksi Sukses</div>
        <div style="font-size:1.75rem; font-weight:700; color:var(--bm-green); margin-top:6px;">
            {{ number_format($totalOrders) }} pesanan
        </div>
    </div>
    <div class="surface-box" style="margin-bottom:0;">
        <div style="font-size:0.95rem; font-weight:500;">Rata-rata Nilai Pesanan</div>
        <div style="font-size:1.75rem; font-weight:700; color:var(--bm-green); margin-top:6px;">
            Rp {{ number_format($totalOrders > 0 ? ($totalRevenue / $totalOrders) : 0, 0, ',', '.') }}
        </div>
    </div>
</div>

<div class="bm-table-wrap" style="margin-bottom:26px;">
    <div class="bm-table-title">Agregasi Penjualan Bulanan (<span style="color:#D32F2F;">GROUP BY Bulan</span>)</div>
    <table class="bm-table">
        <thead>
            <tr>
                <th>Bulan (YYYY-MM)</th>
                <th>Jumlah Pesanan</th>
                <th>Total Pendapatan</th>
                <th>Rata-rata Transaksi</th>
            </tr>
        </thead>
        <tbody>
            @forelse($monthlyRows as $row)
                <tr>
                    <td style="font-weight:700;">{{ $row->bulan }}</td>
                    <td>{{ number_format($row->total_pesanan) }} transaksi</td>
                    <td style="font-weight:700; color:var(--bm-green);">Rp {{ number_format($row->total_pendapatan, 2, ',', '.') }}</td>
                    <td>Rp {{ number_format($row->rata_rata_transaksi, 2, ',', '.') }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="4" style="text-align:center; padding:20px;">Belum ada data penjualan untuk periode ini.</td>
                </tr>
            @endforelse
        </tbody>
    </table>
</div>

<div class="bm-table-wrap">
    <div class="bm-table-title">Ringkasan Penjualan per Kategori Produk</div>
    <table class="bm-table">
        <thead>
            <tr>
                <th>Kategori Produk</th>
                <th>Total Unit Terjual</th>
                <th>Total Omzet Produk</th>
            </tr>
        </thead>
        <tbody>
            @foreach($categoryRows as $cat)
                <tr>
                    <td style="font-weight:600;">{{ ucfirst($cat->kategori) }}</td>
                    <td>{{ number_format($cat->total_unit) }} unit</td>
                    <td style="font-weight:700; color:var(--bm-green);">Rp {{ number_format($cat->total_omzet, 2, ',', '.') }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>
</div>
@endsection