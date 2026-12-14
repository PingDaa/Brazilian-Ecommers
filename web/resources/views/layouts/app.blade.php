<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title', 'Brazilian Mart')</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        :root {
            --bm-green: #009944;
            --bm-green-dark: #006837;
            --bm-green-hover: #008039;
            --bm-yellow: #F7E800;
            --bm-navy: #1B1464;
            --bm-blue-pin: #1A00FF;
            --bm-surface: #EFECEB;
            --bm-pill-gray: #D5DCE2;
            --bm-border: #4A4A4A;
            --bm-red: #D32F2F;
            --bm-red-soft: #E09696;
        }

        * { box-sizing: border-box; margin: 0; padding: 0; }

        body {
            font-family: 'Poppins', sans-serif;
            background-color: #FFFFFF;
            color: var(--bm-navy);
            min-height: 100vh;
        }

        /* Navbar Hijau Brazilian Mart */
        .bm-navbar {
            background-color: var(--bm-green);
            padding: 12px 36px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 18px;
            flex-wrap: wrap;
        }

        .bm-brand {
            display: flex;
            align-items: center;
            gap: 10px;
            text-decoration: none;
            color: var(--bm-yellow);
            font-weight: 700;
            font-size: 1.15rem;
            line-height: 1.15;
        }

        .bm-nav-links {
            display: flex;
            align-items: center;
            gap: 12px;
            flex-wrap: wrap;
        }

        .bm-nav-link {
            text-decoration: none;
            color: var(--bm-yellow);
            font-weight: 500;
            font-size: 0.96rem;
            padding: 8px 18px;
            border-radius: 12px;
            transition: background-color 0.2s, color 0.2s;
            text-align: center;
            line-height: 1.2;
        }

        .bm-nav-link:hover {
            background-color: rgba(0, 104, 55, 0.45);
            color: #FFFFFF;
        }

        .bm-nav-link.active {
            background-color: var(--bm-green-dark);
            color: #FFFFFF;
        }

        .bm-nav-user {
            display: flex;
            align-items: center;
            gap: 14px;
            color: #FFFFFF;
            font-weight: 700;
            font-size: 0.98rem;
        }

        .bm-operator-profile {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 5px;
        }

        .bm-avatar-circle {
            width: 38px;
            height: 38px;
            border-radius: 50%;
            background-color: #E5E7EB;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
        }

        .btn-logout-outline {
            background: transparent;
            border: 1.5px solid #FFFFFF;
            color: #FFFFFF;
            font-family: inherit;
            font-size: 0.82rem;
            font-weight: 500;
            padding: 4px 18px;
            border-radius: 999px;
            cursor: pointer;
            transition: all 0.2s;
        }

        .btn-logout-outline:hover {
            background-color: #FFFFFF;
            color: var(--bm-green);
        }

        /* Container & Typography */
        .bm-container {
            max-width: 1240px;
            margin: 0 auto;
            padding: 32px 28px 60px;
        }

        .page-header {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 16px;
            flex-wrap: wrap;
            margin-bottom: 24px;
        }

        .page-title {
            font-size: 2.1rem;
            font-weight: 700;
            color: var(--bm-green);
            line-height: 1.2;
        }

        .page-subtitle {
            font-size: 0.98rem;
            color: var(--bm-navy);
            margin-top: 4px;
        }

        /* Cards & Surfaces */
        .surface-box {
            background-color: var(--bm-surface);
            border-radius: 24px;
            padding: 22px 26px;
            margin-bottom: 24px;
        }

        .outline-card {
            background-color: #FFFFFF;
            border: 1.5px solid var(--bm-border);
            border-radius: 22px;
            padding: 22px 26px;
            margin-bottom: 20px;
        }

        /* Buttons */
        .btn-bm-green {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            background-color: var(--bm-green);
            color: #FFFFFF;
            border: none;
            border-radius: 14px;
            padding: 10px 22px;
            font-family: inherit;
            font-size: 0.95rem;
            font-weight: 600;
            text-decoration: none;
            cursor: pointer;
            transition: background-color 0.2s;
        }

        .btn-bm-green:hover { background-color: var(--bm-green-hover); }

        .btn-bm-outline {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            background-color: #FFFFFF;
            color: var(--bm-navy);
            border: 1.5px solid var(--bm-green-dark);
            border-radius: 999px;
            padding: 8px 20px;
            font-family: inherit;
            font-size: 0.9rem;
            font-weight: 500;
            text-decoration: none;
            cursor: pointer;
        }

        .btn-bm-outline:hover { background-color: #F4FBF7; }

        /* Action Pills in Table */
        .action-group {
            display: inline-flex;
            border: 1.5px solid var(--bm-green-dark);
            border-radius: 999px;
            overflow: hidden;
            background: #FFFFFF;
        }

        .action-group a,
        .action-group button {
            border: none;
            background: transparent;
            padding: 5px 14px;
            font-family: inherit;
            font-size: 0.84rem;
            font-weight: 500;
            color: var(--bm-navy);
            text-decoration: none;
            cursor: pointer;
        }

        .action-group a:hover { background-color: #E8F5E9; }
        .action-group button:hover { background-color: #FFEBEE; color: var(--bm-red); }
        .action-group .divider { width: 1.5px; background-color: var(--bm-green-dark); }

        /* Forms */
        .bm-input, .bm-select {
            width: 100%;
            height: 44px;
            border: 1.5px solid var(--bm-green-dark);
            border-radius: 999px;
            padding: 0 18px;
            font-family: inherit;
            font-size: 0.92rem;
            color: var(--bm-navy);
            background-color: #FFFFFF;
            outline: none;
        }

        .bm-input:focus, .bm-select:focus {
            border-color: var(--bm-green);
            box-shadow: 0 0 0 3px rgba(0, 153, 68, 0.14);
        }

        /* Tables Admin */
        .bm-table-wrap {
            background-color: var(--bm-surface);
            border-radius: 16px;
            padding: 20px 24px;
            overflow-x: auto;
        }

        .bm-table-title {
            font-size: 1rem;
            font-weight: 700;
            color: var(--bm-navy);
            padding-bottom: 10px;
            border-bottom: 2.5px solid #111111;
        }

        .bm-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 0.9rem;
        }

        .bm-table th {
            text-align: left;
            font-weight: 700;
            color: var(--bm-navy);
            padding: 10px 14px;
            border-bottom: 2.5px solid #111111;
            border-right: 2.5px solid #111111;
        }

        .bm-table th:last-child,
        .bm-table td:last-child {
            border-right: none;
        }

        .bm-table td {
            padding: 11px 14px;
            color: var(--bm-navy);
            border-right: 2.5px solid #111111;
            vertical-align: middle;
        }

        /* Tables Style Operator (Grid Rapi sesuai desain 12.jpg - 16.jpg) */
        .op-grid-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 0.88rem;
            background-color: transparent;
        }

        .op-grid-table th,
        .op-grid-table td {
            border: 1.5px solid #7E759B;
            padding: 10px 14px;
            color: var(--bm-navy);
            text-align: left;
            vertical-align: middle;
        }

        .op-grid-table th {
            font-weight: 700;
            background-color: rgba(255, 255, 255, 0.35);
        }

        .op-clean-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 0.88rem;
        }

        .op-clean-table th,
        .op-clean-table td {
            border: 1px solid #DCD7D5;
            padding: 11px 14px;
            color: var(--bm-navy);
            text-align: left;
            vertical-align: middle;
        }

        .op-clean-table th {
            font-weight: 700;
            background-color: rgba(255, 255, 255, 0.45);
        }

        .op-clean-table tbody tr:hover,
        .op-grid-table tbody tr:hover {
            background-color: rgba(255, 255, 255, 0.65);
        }

        .badge-pill-outline {
            display: inline-block;
            border: 1.5px solid var(--bm-navy);
            border-radius: 999px;
            padding: 2px 12px;
            font-size: 0.78rem;
            font-weight: 600;
            background: #FFFFFF;
        }

        /* Alerts */
        .bm-alert-success {
            background-color: #E8F8EE;
            border: 1.5px solid var(--bm-green);
            color: var(--bm-green-dark);
            border-radius: 16px;
            padding: 12px 18px;
            margin-bottom: 20px;
            font-weight: 500;
        }

        .bm-alert-error {
            background-color: #FFEBEB;
            border: 1.5px solid var(--bm-red);
            color: var(--bm-red);
            border-radius: 16px;
            padding: 12px 18px;
            margin-bottom: 20px;
            font-weight: 500;
        }

        .bm-pagination {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 18px;
            gap: 12px;
        }
    </style>
    @stack('styles')
</head>
<body>
    @auth
    @php
        $user = Auth::user();
        $cartCount = array_sum(session('bm_cart', []));
    @endphp
    <nav class="bm-navbar">
        <a href="{{ $user->isPelanggan() ? route('catalog.index') : route('dashboard') }}" class="bm-brand">
            <svg width="34" height="40" viewBox="0 0 52 62" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M26 2C14.402 2 5 11.402 5 23C5 37.2 26 55 26 55C26 55 47 37.2 47 23C47 11.402 37.598 2 26 2Z" fill="#1A00FF"/>
                <path d="M31.5 14L32.8 11.5M28.5 16.5H35.5L34.7 26.5H29.3L28.5 16.5Z" stroke="#009944" stroke-width="1.8" stroke-linecap="round"/>
                <rect x="29.2" y="18.5" width="5.6" height="7.5" rx="1" fill="#009944"/>
                <path d="M17.5 21.5C17.5 19.8 19.3 18.8 22 18.8C24.7 18.8 26.5 19.8 26.5 21.5H17.5Z" fill="#009944"/>
                <rect x="17" y="22.8" width="10" height="1.6" rx="0.8" fill="#009944"/>
                <rect x="20" y="58.5" width="12" height="2.5" rx="1.25" fill="#1A00FF"/>
            </svg>
            <span>Brazilian<br>Mart</span>
        </a>

        <div class="bm-nav-links">
            @if($user->isAdmin())
                <a href="{{ route('dashboard') }}" class="bm-nav-link {{ request()->routeIs('dashboard') ? 'active' : '' }}">Dashboard</a>
                <a href="{{ route('products.index') }}" class="bm-nav-link {{ request()->routeIs('products.*') ? 'active' : '' }}">Kelola Produk</a>
                <a href="{{ route('customers.index') }}" class="bm-nav-link {{ request()->routeIs('customers.*') ? 'active' : '' }}">Kelola Pelanggan</a>
                <a href="{{ route('orders.index') }}" class="bm-nav-link {{ request()->routeIs('orders.*') ? 'active' : '' }}">Data Pesanan</a>
                <a href="{{ route('order-items.index') }}" class="bm-nav-link {{ request()->routeIs('order-items.*') ? 'active' : '' }}">Item Pesanan</a>
                <a href="{{ route('reports.index') }}" class="bm-nav-link {{ request()->routeIs('reports.*') ? 'active' : '' }}">Laporan</a>
            @elseif($user->isOperator())
                <a href="{{ route('dashboard') }}" class="bm-nav-link {{ request()->routeIs('dashboard') ? 'active' : '' }}">Dashboard</a>
                <a href="{{ route('products.index') }}" class="bm-nav-link {{ request()->routeIs('products.*') ? 'active' : '' }}">Kelola<br>Produk</a>
                <a href="{{ route('orders.index') }}" class="bm-nav-link {{ request()->routeIs('orders.*') ? 'active' : '' }}">Proses<br>Pesanan</a>
                <a href="{{ route('order-items.index') }}" class="bm-nav-link {{ request()->routeIs('order-items.*') ? 'active' : '' }}">Item<br>Pesanan</a>
                <a href="{{ route('operator.customers') }}" class="bm-nav-link {{ request()->routeIs('operator.customers') ? 'active' : '' }}">Pelanggan &amp;<br>View</a>
            @elseif($user->isPelanggan())
                <a href="{{ route('catalog.index') }}" class="bm-nav-link {{ request()->routeIs('catalog.*') ? 'active' : '' }}">Katalog Oleh-Oleh</a>
                <a href="{{ route('checkout.index') }}" class="bm-nav-link {{ request()->routeIs('checkout.*') ? 'active' : '' }}">
                    Keranjang &amp; Checkout @if($cartCount > 0) ({{ $cartCount }}) @endif
                </a>
                <a href="{{ route('pelanggan.orders') }}" class="bm-nav-link {{ request()->routeIs('pelanggan.orders') ? 'active' : '' }}">Pesanan Saya</a>
                <a href="{{ route('pelanggan.account') }}" class="bm-nav-link {{ request()->routeIs('pelanggan.account') ? 'active' : '' }}">Akun Saya</a>
            @endif
        </div>

        @if($user->isAdmin())
            <div class="bm-nav-user">
                <span>{{ $user->username }}</span>
                <form action="{{ route('logout') }}" method="POST">
                    @csrf
                    <button type="submit" class="btn-logout-outline">Logout</button>
                </form>
            </div>
        @elseif($user->isOperator())
            <div class="bm-operator-profile" title="{{ $user->username }}">
                <div class="bm-avatar-circle">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="#9CA3AF" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="12" cy="8" r="4.2"/>
                        <path d="M4 20.5C4 16.8 7.5 14.5 12 14.5C16.5 14.5 20 16.8 20 20.5"/>
                    </svg>
                </div>
                <form action="{{ route('logout') }}" method="POST">
                    @csrf
                    <button type="submit" class="btn-logout-outline">Logout</button>
                </form>
            </div>
        @endif
    </nav>
    @endauth

    <main class="bm-container">
        @if(session('success'))
            <div class="bm-alert-success">{{ session('success') }}</div>
        @endif
        @if(session('error'))
            <div class="bm-alert-error">{{ session('error') }}</div>
        @endif

        @yield('content')
    </main>

    @stack('scripts')
</body>
</html>