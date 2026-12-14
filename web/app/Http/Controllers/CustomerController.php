<?php

namespace App\Http\Controllers;

use App\Models\AppUser;
use App\Models\Customer;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class CustomerController extends Controller
{
    private array $states = [
        'DKI Jakarta', 'Jawa Barat', 'Jawa Tengah', 'DI Yogyakarta', 'Jawa Timur', 'Banten',
    ];

    private function ensureAdmin(): void
    {
        if (!Auth::user()?->isAdmin()) {
            abort(403, 'Halaman ini khusus Admin.');
        }
    }

    public function index(Request $request)
    {
        $this->ensureAdmin();

        $query = Customer::with('appUser');

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('customer_name', 'like', "%{$s}%")
                  ->orWhere('customer_email', 'like', "%{$s}%");
            });
        }

        if ($request->filled('state') && in_array($request->state, $this->states, true)) {
            $query->where('customer_state', $request->state);
        }

        $customers = $query->orderByDesc('created_at')->simplePaginate(15)->withQueryString();

        return view('customers.index', [
            'customers' => $customers,
            'states'    => $this->states,
        ]);
    }

    public function create()
    {
        $this->ensureAdmin();

        return view('customers.form', [
            'customer' => null,
            'states'   => $this->states,
        ]);
    }

    public function store(Request $request)
    {
        $this->ensureAdmin();

        $validated = $request->validate([
            'customer_name'            => ['required', 'string', 'max:100'],
            'customer_email'           => ['required', 'email', 'max:150', 'unique:customers,customer_email'],
            'phone'                    => ['required', 'string', 'max:25'],
            'customer_zip_code_prefix' => ['required', 'digits:5'],
            'customer_city'            => ['required', 'string', 'max:100'],
            'customer_state'           => ['required', Rule::in($this->states)],
            'username'                 => ['required', 'string', 'alpha_dash', 'max:100', 'unique:app_users,username'],
            'password'                 => ['required', 'string', 'min:6'],
            'is_active'                => ['required', 'in:0,1'],
        ]);

        DB::transaction(function () use ($validated) {
            DB::statement('SET @current_user_id = ?', [Auth::id()]);

            $customerId = (string) Str::uuid();

            Customer::create([
                'customer_id'              => $customerId,
                'customer_name'            => $validated['customer_name'],
                'customer_email'           => $validated['customer_email'],
                'phone_encrypted'          => Customer::encryptPhone($validated['phone']),
                'customer_zip_code_prefix' => $validated['customer_zip_code_prefix'],
                'customer_city'            => $validated['customer_city'],
                'customer_state'           => $validated['customer_state'],
            ]);

            AppUser::create([
                'customer_id'   => $customerId,
                'username'      => $validated['username'],
                'password_hash' => password_hash($validated['password'], PASSWORD_BCRYPT, ['cost' => 4]),
                'role'          => 'pelanggan',
                'is_active'     => (int) $validated['is_active'],
            ]);
        });

        Cache::forget('admin_dashboard_stats');

        return redirect()->route('customers.index')->with('success', 'Pelanggan & akun baru berhasil dibuat.');
    }

    public function edit(Customer $customer)
    {
        $this->ensureAdmin();
        $customer->load('appUser');

        return view('customers.form', [
            'customer' => $customer,
            'states'   => $this->states,
        ]);
    }

    public function update(Request $request, Customer $customer)
    {
        $this->ensureAdmin();
        $customer->load('appUser');

        $validated = $request->validate([
            'customer_name'            => ['required', 'string', 'max:100'],
            'customer_email'           => ['required', 'email', 'max:150', Rule::unique('customers', 'customer_email')->ignore($customer->customer_id, 'customer_id')],
            'phone'                    => ['nullable', 'string', 'max:25'],
            'customer_zip_code_prefix' => ['required', 'digits:5'],
            'customer_city'            => ['required', 'string', 'max:100'],
            'customer_state'           => ['required', Rule::in($this->states)],
            'is_active'                => ['required', 'in:0,1'],
            'password'                 => ['nullable', 'string', 'min:6'],
        ]);

        DB::transaction(function () use ($customer, $validated) {
            DB::statement('SET @current_user_id = ?', [Auth::id()]);

            $updateCust = [
                'customer_name'            => $validated['customer_name'],
                'customer_email'           => $validated['customer_email'],
                'customer_zip_code_prefix' => $validated['customer_zip_code_prefix'],
                'customer_city'            => $validated['customer_city'],
                'customer_state'           => $validated['customer_state'],
            ];

            if (!empty($validated['phone'])) {
                $updateCust['phone_encrypted'] = Customer::encryptPhone($validated['phone']);
            }

            $customer->update($updateCust);

            if ($customer->appUser) {
                $userData = ['is_active' => (int) $validated['is_active']];
                if (!empty($validated['password'])) {
                    $userData['password_hash'] = password_hash($validated['password'], PASSWORD_BCRYPT, ['cost' => 4]);
                }
                $customer->appUser->update($userData);
            }
        });

        return redirect()->route('customers.index')->with('success', 'Data pelanggan berhasil diperbarui.');
    }

    public function destroy(Customer $customer)
    {
        $this->ensureAdmin();

        try {
            DB::transaction(function () use ($customer) {
                DB::statement('SET @current_user_id = ?', [Auth::id()]);

                if ($customer->appUser) {
                    $customer->appUser->delete();
                }
                $customer->delete();
            });
            Cache::forget('admin_dashboard_stats');

            return redirect()->route('customers.index')->with('success', 'Pelanggan berhasil dihapus.');
        } catch (QueryException $e) {
            return redirect()->route('customers.index')
                ->with('error', 'Pelanggan memiliki riwayat pesanan sehingga tidak dapat dihapus (nonaktifkan status akun lewat Edit).');
        }
    }
}