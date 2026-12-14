<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title', 'Brazilian Mart')</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-light">
    @auth
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
        <div class="container">
            <a class="navbar-brand fw-bold" href="{{ route('dashboard') }}">Brazilian Mart</a>
            <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarMain">
                <span class="navbar-toggler-icon"></span>
            </button>
            <div class="collapse navbar-collapse" id="navbarMain">
                <ul class="navbar-nav me-auto mb-2 mb-lg-0">
                    <li class="nav-item">
                        <a class="nav-link {{ request()->routeIs('dashboard') ? 'active' : '' }}" href="{{ route('dashboard') }}">Dashboard</a>
                    </li>
                    @if(in_array(auth()->user()->role, ['admin', 'operator']))
                        <li class="nav-item">
                            <a class="nav-link disabled" href="#">Produk (Step 3)</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link disabled" href="#">Data Transaksi 1M (Step 4)</a>
                        </li>
                    @endif
                    @if(auth()->user()->role === 'admin')
                        <li class="nav-item">
                            <a class="nav-link disabled" href="#">Kelola User (Step 3)</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link disabled" href="#">Laporan (Step 5)</a>
                        </li>
                    @endif
                    @if(auth()->user()->role === 'pelanggan')
                        <li class="nav-item">
                            <a class="nav-link disabled" href="#">Belanja / Checkout (Step 4)</a>
                        </li>
                    @endif
                </ul>
                <div class="d-flex align-items-center gap-3 text-white">
                    <span class="small">
                        <strong>{{ auth()->user()->username }}</strong>
                        <span class="badge bg-warning text-dark text-uppercase ms-1">{{ auth()->user()->role }}</span>
                    </span>
                    <form action="{{ route('logout') }}" method="POST" class="m-0">
                        @csrf
                        <button type="submit" class="btn btn-outline-light btn-sm">Logout</button>
                    </form>
                </div>
            </div>
        </div>
    </nav>
    @endauth

    <main class="container py-4">
        @if(session('success'))
            <div class="alert alert-success alert-dismissible fade show">
                {{ session('success') }}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        @endif

        @yield('content')
    </main>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>