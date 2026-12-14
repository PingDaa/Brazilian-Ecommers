<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Brazilian Mart — Masuk &amp; Daftar Pelanggan</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        :root {
            --bm-green: #009944;
            --bm-green-hover: #00823a;
            --bm-blue-pin: #1A00FF;
            --bm-navy: #1B1464;
            --bm-tab-track: #DFE4EA;
            --bm-tab-muted: #706FD3;
            --bm-border: #8E8E93;
            --bm-red: #D32F2F;
            --bm-red-bg: #FFEBEB;
        }

        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        body {
            font-family: 'Poppins', sans-serif;
            background-color: #FFFFFF;
            color: var(--bm-navy);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 36px 20px;
        }

        .auth-wrapper {
            width: 100%;
            max-width: 780px;
            text-align: center;
        }

        /* Brand Header */
        .brand-pin {
            display: inline-flex;
            flex-direction: column;
            align-items: center;
            margin-bottom: 6px;
        }

        .brand-title {
            font-size: 2.6rem;
            font-weight: 700;
            color: var(--bm-green);
            line-height: 1.15;
            letter-spacing: -0.5px;
        }

        .brand-subtitle {
            font-size: 0.98rem;
            font-weight: 400;
            color: var(--bm-navy);
            margin-top: 4px;
            margin-bottom: 28px;
        }

        /* Tab Switcher Pill */
        .tab-switcher {
            display: grid;
            grid-template-columns: 1fr 1fr;
            background-color: var(--bm-tab-track);
            border-radius: 16px;
            padding: 6px;
            margin-bottom: 28px;
        }

        .tab-btn {
            border: none;
            background: transparent;
            font-family: inherit;
            font-size: 1rem;
            font-weight: 500;
            color: var(--bm-tab-muted);
            padding: 10px 16px;
            border-radius: 12px;
            cursor: pointer;
            transition: all 0.2s ease;
        }

        .tab-btn.active {
            background-color: #FFFFFF;
            color: var(--bm-navy);
            font-weight: 500;
            box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
        }

        /* Alert Error Box */
        .alert-error-box {
            background-color: var(--bm-red-bg);
            border: 1.5px solid var(--bm-red);
            color: var(--bm-navy);
            border-radius: 18px;
            padding: 18px 20px;
            margin-bottom: 22px;
            font-size: 1rem;
            font-weight: 500;
            text-align: center;
        }

        .alert-error-box .alert-detail {
            display: block;
            font-size: 0.85rem;
            color: var(--bm-red);
            margin-top: 4px;
            font-weight: 400;
        }

        /* Form Elements */
        .auth-form {
            text-align: left;
        }

        .form-group {
            margin-bottom: 18px;
        }

        .form-row-2 {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 28px;
        }

        .form-label {
            display: block;
            font-size: 0.98rem;
            font-weight: 500;
            color: var(--bm-navy);
            margin-bottom: 8px;
            padding-left: 10px;
        }

        .form-control-pill {
            width: 100%;
            height: 48px;
            border: 1.5px solid var(--bm-border);
            border-radius: 18px;
            padding: 0 18px;
            font-family: inherit;
            font-size: 0.96rem;
            color: var(--bm-navy);
            background-color: #FFFFFF;
            outline: none;
            transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .form-control-pill:focus {
            border-color: var(--bm-green);
            box-shadow: 0 0 0 3px rgba(0, 153, 68, 0.12);
        }

        .form-control-pill.is-invalid {
            border-color: var(--bm-red);
        }

        select.form-control-pill {
            appearance: none;
            -webkit-appearance: none;
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='%231B1464' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
            background-repeat: no-repeat;
            background-position: right 18px center;
            padding-right: 44px;
            cursor: pointer;
        }

        .btn-submit-pill {
            width: 100%;
            height: 50px;
            margin-top: 14px;
            border: none;
            border-radius: 18px;
            background-color: var(--bm-green);
            color: #FFFFFF;
            font-family: inherit;
            font-size: 1.05rem;
            font-weight: 500;
            cursor: pointer;
            transition: background-color 0.2s ease, transform 0.1s ease;
        }

        .btn-submit-pill:hover {
            background-color: var(--bm-green-hover);
        }

        .btn-submit-pill:active {
            transform: scale(0.995);
        }

        .hidden {
            display: none;
        }

        @media (max-width: 640px) {
            .brand-title {
                font-size: 2.1rem;
            }
            .form-row-2 {
                grid-template-columns: 1fr;
                gap: 0;
            }
        }
    </style>
</head>
<body>
    @php
        $hasLoginError = $errors->has('login_failed') || $errors->has('login_id');
        $hasRegisterError = $errors->has('customer_name')
            || $errors->has('customer_email')
            || $errors->has('username')
            || $errors->has('phone')
            || $errors->has('customer_state')
            || $errors->has('customer_city')
            || $errors->has('password');
        $activeTab = $hasRegisterError ? 'register' : 'login';
    @endphp

    <div class="auth-wrapper">
        {{-- Logo Pin Biru --}}
        <div class="brand-pin">
            <svg width="52" height="62" viewBox="0 0 52 62" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M26 2C14.402 2 5 11.402 5 23C5 37.2 26 55 26 55C26 55 47 37.2 47 23C47 11.402 37.598 2 26 2Z" fill="#1A00FF"/>
                <path d="M31.5 14L32.8 11.5M28.5 16.5H35.5L34.7 26.5H29.3L28.5 16.5Z" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                <rect x="29.2" y="18.5" width="5.6" height="7.5" rx="1" fill="#FFFFFF"/>
                <path d="M17.5 21.5C17.5 19.8 19.3 18.8 22 18.8C24.7 18.8 26.5 19.8 26.5 21.5H17.5Z" fill="#FFFFFF"/>
                <rect x="17" y="22.8" width="10" height="1.6" rx="0.8" fill="#FFFFFF"/>
                <path d="M17.8 25.5H26.2C26.2 26.4 25.5 27 24.6 27H19.4C18.5 27 17.8 26.4 17.8 25.5Z" fill="#FFFFFF"/>
                <rect x="20" y="58.5" width="12" height="2.5" rx="1.25" fill="#1A00FF"/>
            </svg>
        </div>

        <h1 class="brand-title">Brazilian Mart</h1>
        <p class="brand-subtitle">Oleh Oleh khas Brazil | Single Store E-commerce (Pulau Jawa)</p>

        {{-- Tab Switcher --}}
        <div class="tab-switcher" role="tablist">
            <button type="button"
                    id="tab-login-btn"
                    class="tab-btn {{ $activeTab === 'login' ? 'active' : '' }}"
                    onclick="switchTab('login')">
                Masuk Akun
            </button>
            <button type="button"
                    id="tab-register-btn"
                    class="tab-btn {{ $activeTab === 'register' ? 'active' : '' }}"
                    onclick="switchTab('register')">
                Daftar Pelanggan Baru
            </button>
        </div>

        {{-- ================= FORM 1: MASUK AKUN ================= --}}
        <div id="panel-login" class="{{ $activeTab === 'login' ? '' : 'hidden' }}">
            @if(session('success'))
                <div style="background:#E8F8EE; border:1.5px solid var(--bm-green); color:#006837; border-radius:18px; padding:14px 20px; margin-bottom:22px; font-weight:500;">
                    {{ session('success') }}
                </div>
            @endif

            @if($hasLoginError)
                <div class="alert-error-box">
                    Login Gagal !
                </div>
            @endif

            <form action="{{ route('login.post') }}" method="POST" class="auth-form">
                @csrf
                <div class="form-group">
                    <label for="login_id" class="form-label">Email Pelanggan / Username</label>
                    <input type="text"
                           id="login_id"
                           name="login_id"
                           value="{{ old('login_id') }}"
                           class="form-control-pill {{ $hasLoginError ? 'is-invalid' : '' }}"
                           required
                           autofocus>
                </div>

                <div class="form-group">
                    <label for="login_password" class="form-label">Password</label>
                    <input type="password"
                           id="login_password"
                           name="password"
                           class="form-control-pill {{ $hasLoginError ? 'is-invalid' : '' }}"
                           required>
                </div>

                <button type="submit" class="btn-submit-pill">Masuk</button>
            </form>
        </div>

        {{-- ================= FORM 2: DAFTAR PELANGGAN BARU ================= --}}
        <div id="panel-register" class="{{ $activeTab === 'register' ? '' : 'hidden' }}">
            @if($hasRegisterError)
                <div class="alert-error-box">
                    Pendaftaran Gagal !
                    <span class="alert-detail">{{ $errors->first() }}</span>
                </div>
            @endif

            <form action="{{ route('register.post') }}" method="POST" class="auth-form">
                @csrf
                <div class="form-group">
                    <label for="customer_name" class="form-label">Nama Lengkap</label>
                    <input type="text"
                           id="customer_name"
                           name="customer_name"
                           value="{{ old('customer_name') }}"
                           class="form-control-pill {{ $errors->has('customer_name') ? 'is-invalid' : '' }}"
                           required>
                </div>

                <div class="form-row-2">
                    <div class="form-group">
                        <label for="customer_email" class="form-label">Email</label>
                        <input type="email"
                               id="customer_email"
                               name="customer_email"
                               value="{{ old('customer_email') }}"
                               class="form-control-pill {{ $errors->has('customer_email') ? 'is-invalid' : '' }}"
                               required>
                    </div>

                    <div class="form-group">
                        <label for="reg_username" class="form-label">Username</label>
                        <input type="text"
                               id="reg_username"
                               name="username"
                               value="{{ old('username') }}"
                               class="form-control-pill {{ $errors->has('username') ? 'is-invalid' : '' }}"
                               required>
                    </div>
                </div>

                <div class="form-row-2">
                    <div class="form-group">
                        <label for="customer_state" class="form-label">Provinsi</label>
                        <select id="customer_state"
                                name="customer_state"
                                class="form-control-pill {{ $errors->has('customer_state') ? 'is-invalid' : '' }}"
                                onchange="updateCities()"
                                required>
                            <option value="" disabled {{ old('customer_state') ? '' : 'selected' }}></option>
                            <option value="DKI Jakarta" {{ old('customer_state') === 'DKI Jakarta' ? 'selected' : '' }}>DKI Jakarta</option>
                            <option value="Jawa Barat" {{ old('customer_state') === 'Jawa Barat' ? 'selected' : '' }}>Jawa Barat</option>
                            <option value="Jawa Tengah" {{ old('customer_state') === 'Jawa Tengah' ? 'selected' : '' }}>Jawa Tengah</option>
                            <option value="DI Yogyakarta" {{ old('customer_state') === 'DI Yogyakarta' ? 'selected' : '' }}>DI Yogyakarta</option>
                            <option value="Jawa Timur" {{ old('customer_state') === 'Jawa Timur' ? 'selected' : '' }}>Jawa Timur</option>
                            <option value="Banten" {{ old('customer_state') === 'Banten' ? 'selected' : '' }}>Banten</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label for="customer_city" class="form-label">Kota / Kabupaten</label>
                        <select id="customer_city"
                                name="customer_city"
                                class="form-control-pill {{ $errors->has('customer_city') ? 'is-invalid' : '' }}"
                                required>
                            <option value="" disabled selected></option>
                        </select>
                    </div>
                </div>

                <div class="form-row-2">
                    <div class="form-group">
                        <label for="reg_phone" class="form-label">Nomor Telepon</label>
                        <input type="tel"
                               id="reg_phone"
                               name="phone"
                               value="{{ old('phone') }}"
                               class="form-control-pill {{ $errors->has('phone') ? 'is-invalid' : '' }}"
                               required>
                    </div>

                    <div class="form-group">
                        <label for="reg_password" class="form-label">Password</label>
                        <input type="password"
                               id="reg_password"
                               name="password"
                               class="form-control-pill {{ $errors->has('password') ? 'is-invalid' : '' }}"
                               required>
                    </div>
                </div>

                <button type="submit" class="btn-submit-pill">Buat Akun</button>
            </form>
        </div>
    </div>

    <script>
        const citiesByProvince = {
            'DKI Jakarta': [
                'Jakarta Pusat', 'Jakarta Utara', 'Jakarta Barat', 'Jakarta Selatan', 'Jakarta Timur', 'Kepulauan Seribu'
            ],
            'Jawa Barat': [
                'Kota Bandung', 'Kabupaten Bandung', 'Kota Bekasi', 'Kabupaten Bekasi', 'Kota Bogor',
                'Kabupaten Bogor', 'Kota Depok', 'Kota Cimahi', 'Kota Cirebon', 'Kota Tasikmalaya', 'Kabupaten Karawang'
            ],
            'Jawa Tengah': [
                'Kota Semarang', 'Kota Surakarta', 'Kota Magelang', 'Kota Pekalongan', 'Kota Salatiga',
                'Kota Tegal', 'Kabupaten Banyumas', 'Kabupaten Cilacap', 'Kabupaten Klaten', 'Kabupaten Kudus'
            ],
            'DI Yogyakarta': [
                'Kota Yogyakarta', 'Kabupaten Sleman', 'Kabupaten Bantul', 'Kabupaten Kulon Progo', 'Kabupaten Gunungkidul'
            ],
            'Jawa Timur': [
                'Kota Surabaya', 'Kota Malang', 'Kabupaten Malang', 'Kabupaten Sidoarjo', 'Kabupaten Gresik',
                'Kota Kediri', 'Kota Batu', 'Kota Madiun', 'Kota Mojokerto', 'Kabupaten Banyuwangi', 'Kabupaten Jember'
            ],
            'Banten': [
                'Kota Tangerang', 'Kota Tangerang Selatan', 'Kabupaten Tangerang', 'Kota Serang', 'Kabupaten Serang', 'Kota Cilegon', 'Kabupaten Lebak'
            ]
        };

        function switchTab(tab) {
            const loginPanel = document.getElementById('panel-login');
            const registerPanel = document.getElementById('panel-register');
            const loginBtn = document.getElementById('tab-login-btn');
            const registerBtn = document.getElementById('tab-register-btn');

            if (tab === 'login') {
                loginPanel.classList.remove('hidden');
                registerPanel.classList.add('hidden');
                loginBtn.classList.add('active');
                registerBtn.classList.remove('active');
            } else {
                loginPanel.classList.add('hidden');
                registerPanel.classList.remove('hidden');
                loginBtn.classList.remove('active');
                registerBtn.classList.add('active');
            }
        }

        function updateCities(selectedCity = '') {
            const stateSelect = document.getElementById('customer_state');
            const citySelect = document.getElementById('customer_city');
            const cities = citiesByProvince[stateSelect.value] || [];

            citySelect.innerHTML = '<option value="" disabled ' + (selectedCity ? '' : 'selected') + '></option>';

            cities.forEach(function (city) {
                const opt = document.createElement('option');
                opt.value = city;
                opt.textContent = city;
                if (city === selectedCity) {
                    opt.selected = true;
                }
                citySelect.appendChild(opt);
            });
        }

        document.addEventListener('DOMContentLoaded', function () {
            const oldState = @json(old('customer_state', ''));
            const oldCity = @json(old('customer_city', ''));
            if (oldState) {
                updateCities(oldCity);
            }
        });
    </script>
</body>
</html>