@extends('layouts.app')

@section('title', 'Login — Brazilian Mart')

@section('content')
<div class="row justify-content-center align-items-center" style="min-height: 80vh;">
    <div class="col-md-5">
        <div class="card shadow-sm border-0">
            <div class="card-body p-4">
                <h4 class="fw-bold text-center mb-1">Brazilian Mart</h4>
                <p class="text-muted text-center small mb-4">Sistem Manajemen E-Commerce & Basis Data</p>

                @if($errors->any())
                    <div class="alert alert-danger small">
                        {{ $errors->first() }}
                    </div>
                @endif

                <form action="{{ route('login.post') }}" method="POST">
                    @csrf
                    <div class="mb-3">
                        <label for="username" class="form-label">Username</label>
                        <input type="text" id="username" name="username" value="{{ old('username') }}"
                               class="form-control" placeholder="Masukkan username" required autofocus>
                    </div>
                    <div class="mb-3">
                        <label for="password" class="form-label">Password</label>
                        <input type="password" id="password" name="password"
                               class="form-control" placeholder="Masukkan password" required>
                    </div>
                    <button type="submit" class="btn btn-primary w-100 fw-semibold">Masuk</button>
                </form>

                <hr class="my-4">
                <div class="small text-muted">
                    <strong>Akun Demo Pengujian (Password: <code>password123</code>):</strong>
                    <ul class="mb-0 mt-1 ps-3">
                        <li>Admin: <code>admin_demo</code></li>
                        <li>Operator: <code>operator_demo</code></li>
                        <li>Pelanggan: <code>pelanggan_demo</code></li>
                    </ul>
                </div>
            </div>
        </div>
    </div>
</div>
@endsection