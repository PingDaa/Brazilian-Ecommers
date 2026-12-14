<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ProductController extends Controller
{
    private array $categories = ['makanan', 'minuman', 'pakaian_fashion', 'souvenir'];

    private function ensureStaff(): void
    {
        $user = Auth::user();
        if (!$user || (!$user->isAdmin() && !$user->isOperator())) {
            abort(403, 'Akses ditolak.');
        }
    }

    public function index(Request $request)
    {
        $this->ensureStaff();

        $query = Product::query();

        if ($request->filled('search')) {
            $query->where('product_name', 'like', '%' . $request->search . '%');
        }

        if ($request->filled('category') && in_array($request->category, $this->categories, true)) {
            $query->where('product_category_name', $request->category);
        }

        $products = $query->orderByDesc('created_at')->simplePaginate(15)->withQueryString();

        return view('products.index', [
            'products'   => $products,
            'categories' => $this->categories,
        ]);
    }

    public function create()
    {
        $this->ensureStaff();

        return view('products.form', [
            'product'    => null,
            'categories' => $this->categories,
        ]);
    }

    public function store(Request $request)
    {
        $this->ensureStaff();

        $validated = $request->validate([
            'product_name'               => ['required', 'string', 'max:150'],
            'product_category_name'      => ['required', Rule::in($this->categories)],
            'price'                      => ['required', 'numeric', 'min:0'],
            'stock'                      => ['required', 'integer', 'min:0'],
            'product_description_length' => ['nullable', 'integer', 'min:0'],
            'product_weight_g'           => ['required', 'integer', 'min:1'],
            'product_length_cm'          => ['required', 'integer', 'min:1'],
            'product_height_cm'          => ['required', 'integer', 'min:1'],
            'product_width_cm'           => ['required', 'integer', 'min:1'],
        ]);

        $validated['product_id'] = (string) Str::uuid();
        $validated['product_description_length'] = $validated['product_description_length'] ?? 100;
        $validated['product_photos_qty'] = 1;

        DB::statement('SET @current_user_id = ?', [Auth::id()]);
        Product::create($validated);
        Cache::forget('admin_dashboard_stats');

        return redirect()->route('products.index')->with('success', 'Produk baru berhasil ditambahkan.');
    }

    public function edit(Product $product)
    {
        $this->ensureStaff();

        return view('products.form', [
            'product'    => $product,
            'categories' => $this->categories,
        ]);
    }

    public function update(Request $request, Product $product)
    {
        $this->ensureStaff();

        $validated = $request->validate([
            'product_name'               => ['required', 'string', 'max:150'],
            'product_category_name'      => ['required', Rule::in($this->categories)],
            'price'                      => ['required', 'numeric', 'min:0'],
            'stock'                      => ['required', 'integer', 'min:0'],
            'product_description_length' => ['nullable', 'integer', 'min:0'],
            'product_weight_g'           => ['required', 'integer', 'min:1'],
            'product_length_cm'          => ['required', 'integer', 'min:1'],
            'product_height_cm'          => ['required', 'integer', 'min:1'],
            'product_width_cm'           => ['required', 'integer', 'min:1'],
        ]);

        DB::statement('SET @current_user_id = ?', [Auth::id()]);
        $product->update($validated);

        return redirect()->route('products.index')->with('success', 'Data produk berhasil diperbarui.');
    }

    public function destroy(Product $product)
    {
        $this->ensureStaff();

        try {
            DB::statement('SET @current_user_id = ?', [Auth::id()]);
            $product->delete();
            Cache::forget('admin_dashboard_stats');

            return redirect()->route('products.index')->with('success', 'Produk berhasil dihapus.');
        } catch (QueryException $e) {
            return redirect()->route('products.index')
                ->with('error', 'Produk tidak dapat dihapus karena sudah tercatat pada riwayat pesanan.');
        }
    }
}