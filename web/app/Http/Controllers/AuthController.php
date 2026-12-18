<?php

namespace App\Http\Controllers;

use App\Models\AppUser;
use App\Models\Customer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Cache;

class AuthController extends Controller
{
    public function showLogin()
    {
        if (Auth::check()) {
            return redirect()->route('dashboard');
        }

        return view('auth.login');
    }

    public function login(Request $request)
    {
        $request->validate([
            'login_id' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        $loginInput = trim($request->input('login_id'));
        $username = $loginInput;

        // Jika user memasukkan email pelanggan, cari username yang tertaut di app_users
        if (filter_var($loginInput, FILTER_VALIDATE_EMAIL)) {
            $customer = Customer::where('customer_email', $loginInput)->first();
            $username = $customer?->appUser?->username ?? '__invalid_email__';
        }

        if (Auth::attempt([
            'username'  => $username,
            'password'  => $request->input('password'),
            'is_active' => 1,
        ])) {
            $request->session()->regenerate();
            return redirect()->intended(route('dashboard'));
        }

        return back()
            ->withErrors(['login_failed' => 'Login Gagal !'])
            ->withInput($request->only('login_id'));
    }

public function register(Request $request)
    {
        $allowedStates = [
            'DKI Jakarta',
            'Jawa Barat',
            'Jawa Tengah',
            'DI Yogyakarta',
            'Jawa Timur',
            'Banten',
        ];

        $validated = $request->validate([
            'customer_name'  => ['required', 'string', 'max:100'],
            'customer_email' => [
                'required',
                'email',
                'max:150',
                function ($attribute, $value, $fail) {
                    $activeEmailExists = DB::table('customers as c')
                        ->join('app_users as u', 'c.customer_id', '=', 'u.customer_id')
                        ->where('c.customer_email', $value)
                        ->where('u.is_active', 1)
                        ->exists();

                    if ($activeEmailExists) {
                        $fail('Email sudah terdaftar pada akun aktif.');
                    }
                },
            ],
            'username'       => [
                'required',
                'string',
                'alpha_dash',
                'min:4',
                'max:100',
                function ($attribute, $value, $fail) {
                    $activeUserExists = AppUser::where('username', $value)
                        ->where('is_active', 1)
                        ->exists();

                    if ($activeUserExists) {
                        $fail('Username sudah digunakan oleh akun aktif.');
                    }
                },
            ],
            'customer_state' => ['required', Rule::in($allowedStates)],
            'customer_city'  => ['required', 'string', 'max:100'],
            'password'       => ['required', 'string', 'min:6'],
        ], [
            'username.alpha_dash' => 'Username hanya boleh huruf, angka, garis bawah, atau tanda hubung.',
            'password.min'        => 'Password minimal 6 karakter.',
        ]);

        $defaultZipByState = [
            'DKI Jakarta'   => '10110',
            'Jawa Barat'    => '40111',
            'Jawa Tengah'   => '50132',
            'DI Yogyakarta' => '55111',
            'Jawa Timur'    => '60111',
            'Banten'        => '42111',
        ];

        $appUser = DB::transaction(function () use ($validated, $defaultZipByState) {
            $archivePrefix = 'del_' . uniqid() . '_';

            // Jika ada baris pelanggan lama yang sudah nonaktif dengan email sama,
            // arsipkan email baris lama agar slot UNIQUE terbuka tanpa menghapus baris lama
            $oldInactiveCustomers = Customer::where('customer_email', $validated['customer_email'])->get();
            foreach ($oldInactiveCustomers as $oldCust) {
                $oldCust->update([
                    'customer_email' => Str::limit($archivePrefix . $oldCust->customer_email, 150, ''),
                ]);
            }

            // Jika ada baris app_users lama yang sudah nonaktif (is_active = 0) dengan username sama,
            // arsipkan username baris lama agar baris baru bisa memakai username tersebut
            $oldInactiveUsers = AppUser::where('username', $validated['username'])
                ->where('is_active', 0)
                ->get();
            foreach ($oldInactiveUsers as $oldUsr) {
                $oldUsr->update([
                    'username' => Str::limit($archivePrefix . $oldUsr->username, 100, ''),
                ]);
            }

            // Buat baris BARU di tabel customers & app_users
            $customerId = (string) Str::uuid();

            Customer::create([
                'customer_id'              => $customerId,
                'customer_name'            => $validated['customer_name'],
                'customer_email'           => $validated['customer_email'],
                'phone_encrypted'          => Customer::encryptPhone('080000000000'),
                'customer_zip_code_prefix' => $defaultZipByState[$validated['customer_state']] ?? '10110',
                'customer_city'            => $validated['customer_city'],
                'customer_state'           => $validated['customer_state'],
            ]);

            return AppUser::create([
                'customer_id'   => $customerId,
                'username'      => $validated['username'],
                'password_hash' => password_hash($validated['password'], PASSWORD_BCRYPT, ['cost' => 12]),
                'role'          => 'pelanggan',
                'is_active'     => 1,
            ]);
        });

        Cache::forget('admin_dashboard_stats');
        Auth::login($appUser);
        $request->session()->regenerate();

        return redirect()->route('dashboard');
    }

    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login');
    }
}