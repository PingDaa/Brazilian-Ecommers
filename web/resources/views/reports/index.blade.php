@extends('layouts.app')

@section('title', 'Laporan Penjualan Bulanan — Brazilian Mart')

@section('content')
@php
    $namaBulan = [
        '01' => 'Januari', '02' => 'Februari', '03' => 'Maret',
        '04' => 'April',   '05' => 'Mei',      '06' => 'Juni',
        '07' => 'Juli',    '08' => 'Agustus',  '09' => 'September',
        '10' => 'Oktober', '11' => 'November', '12' => 'Desember',
    ];
    $formatBulan = function (string $ym) use ($namaBulan): string {
        [$y, $m] = explode('-', $ym);
        return ($namaBulan[$m] ?? $m) . ' ' . $y . ' (' . $ym . ')';
    };
@endphp

<div class="page-header">
    <div>
        <h1 class="page-title">Laporan Penjualan Bulanan</h1>
        <p class="page-subtitle">Rekapitulasi transaksi dan omzet per kategori pada bulan terpilih (khusus Admin)</p>
    </div>
</div>

<form action="{{ route('reports.index') }}" method="GET" class="surface-box">
    <div style="display: grid; grid-template-columns: 1fr auto; gap: 16px; align-items: end;">
        <div>
            <label style="display:block; font-weight:700; font-size:0.92rem; margin-bottom:6px; padding-left:8px;">
                Pilih Bulan Laporan
            </label>
            <select name="month" class="bm-select" onchange="this.form.submit()">
                @forelse($availableMonths as $ym)
                    <option value="{{ $ym }}" {{ $selectedMonth === $ym ? 'selected' : '' }}>
                        {{ $formatBulan($ym) }}
                    </option>
                @empty
                    <option value="{{ $selectedMonth }}">{{ $selectedMonth }}</option>
                @endforelse
            </select>
        </div>

        <div style="display: flex; gap: 10px;">
            <button type="submit" class="btn-bm-green" style="border-radius: 999px; height: 44px;">Tampilkan</button>
            <a href="{{ route('reports.index') }}" class="btn-bm-outline" style="height: 44px;">&#8635; Bulan Terbaru</a>
        </div>
    </div>
</form>

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 20px;">
    <div class="surface-box" style="margin-bottom: 0;">
        <div style="font-size: 0.82rem; opacity: 0.8;">Total Pendapatan ({{ $selectedMonth }})</div>
        <div style="font-size: 1.45rem; font-weight: 700; color: var(--bm-green-dark); margin-top: 4px;">
            Rp {{ number_format($totalRevenue, 0, ',', '.') }}
        </div>
    </div>

    <div class="surface-box" style="margin-bottom: 0;">
        <div style="font-size: 0.82rem; opacity: 0.8;">Total Pesanan Sukses</div>
        <div style="font-size: 1.45rem; font-weight: 700; margin-top: 4px;">
            {{ number_format($totalOrders, 0, ',', '.') }} pesanan
        </div>
    </div>

    <div class="surface-box" style="margin-bottom: 0;">
        <div style="font-size: 0.82rem; opacity: 0.8;">Rata-rata Nilai Transaksi</div>
        <div style="font-size: 1.45rem; font-weight: 700; margin-top: 4px;">
            Rp {{ number_format($avgOrder, 0, ',', '.') }}
        </div>
    </div>
</div>

<div class="bm-table-wrap" style="margin-bottom: 22px;">
    <div class="bm-table-title">Omzet per Kategori Produk — {{ $formatBulan($selectedMonth) }}</div>
    <table class="bm-table">
        <thead>
            <tr>
                <th>Kategori Produk</th>
                <th style="text-align:right;">Total Unit Terjual</th>
                <th style="text-align:right;">Total Omzet</th>
            </tr>
        </thead>
        <tbody>
            @forelse($categoryRows as $cat)
                <tr>
                    <td style="font-weight: 600;">{{ ucfirst(str_replace('_', ' ', $cat->kategori)) }}</td>
                    <td style="text-align:right;">{{ number_format($cat->total_unit, 0, ',', '.') }} unit</td>
                    <td style="text-align:right; font-weight: 600;">Rp {{ number_format($cat->total_omzet, 0, ',', '.') }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="3" style="text-align:center; padding:18px;">Belum ada penjualan produk pada bulan ini.</td>
                </tr>
            @endforelse
        </tbody>
    </table>
</div>

<div class="bm-table-wrap">
    <div class="bm-table-title">Rincian Penjualan Harian — {{ $formatBulan($selectedMonth) }}</div>
    <table class="bm-table">
        <thead>
            <tr>
                <th>Tanggal</th>
                <th style="text-align:right;">Jumlah Pesanan</th>
                <th style="text-align:right;">Total Pendapatan</th>
                <th style="text-align:right;">Rata-rata Transaksi</th>
            </tr>
        </thead>
        <tbody>
            @forelse($dailyRows as $row)
                <tr>
                    <td style="font-weight: 600;">{{ $row->tanggal }}</td>
                    <td style="text-align:right;">{{ number_format($row->total_pesanan, 0, ',', '.') }}</td>
                    <td style="text-align:right; font-weight: 600;">Rp {{ number_format($row->total_pendapatan, 0, ',', '.') }}</td>
                    <td style="text-align:right;">Rp {{ number_format($row->rata_rata_transaksi, 0, ',', '.') }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="4" style="text-align:center; padding:18px;">Tidak ada transaksi pada bulan ini.</td>
                </tr>
            @endforelse
        </tbody>
    </table>
</div>
@endsection