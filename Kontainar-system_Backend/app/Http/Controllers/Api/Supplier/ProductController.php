<?php

namespace App\Http\Controllers\Api\Supplier;

use App\Http\Controllers\Controller;
use App\Models\Supplier;
use App\Models\SupplierProduct;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ProductController extends Controller
{
    /**
     * Get supplier from request (authenticated via Hub SSO)
     */
    private function getSupplier(Request $request): ?Supplier
    {
        $user = $request->user();
        if (!$user) {
            \Illuminate\Support\Facades\Log::info('getSupplier: No user found in request');
            return null;
        }

        \Illuminate\Support\Facades\Log::info('getSupplier: User details', [
            'id' => $user->id,
            'email' => $user->email,
            'role' => $user->role,
            'hub_user_id' => $user->hub_user_id,
        ]);

        // First try to find by hub_user_id (proper SSO integration)
        if ($user->hub_user_id) {
            $supplier = Supplier::findByHubUserId($user->hub_user_id);
            if ($supplier) {
                \Illuminate\Support\Facades\Log::info('getSupplier: Found by hub_user_id', ['supplier_id' => $supplier->id]);
                return $supplier;
            }
        }

        // Fallback: find supplier by user email (for testing/demo)
        $supplier = Supplier::where('email', $user->email)->first();
        if ($supplier) {
            \Illuminate\Support\Facades\Log::info('getSupplier: Found by email', ['supplier_id' => $supplier->id]);
            return $supplier;
        }

        // For supplier role users, return the first available supplier (development only)
        // Check role case-insensitively
        if (strtolower($user->role) === 'supplier') {
            $supplier = Supplier::active()->first();
            if ($supplier) {
                \Illuminate\Support\Facades\Log::info('getSupplier: Found active supplier fallback', ['supplier_id' => $supplier->id]);
                return $supplier;
            } else {
                \Illuminate\Support\Facades\Log::warning('getSupplier: User has supplier role but NO active supplier found in DB');
            }
        } else {
            \Illuminate\Support\Facades\Log::warning('getSupplier: User role mismatch', ['user_role' => $user->role, 'expected' => 'supplier']);
        }

        return null;
    }

    /**
     * Display a listing of the supplier's products.
     */
    public function index(Request $request): JsonResponse
    {
        $supplier = $this->getSupplier($request);
        
        if (!$supplier) {
            return response()->json(['message' => 'Supplier not found'], 404);
        }

        $query = $supplier->products()->with('brand');

        // Search
        if ($request->has('search')) {
            $search = $request->get('search');
            $query->where(function ($q) use ($search) {
                $q->whereRaw("JSON_UNQUOTE(JSON_EXTRACT(name, '$.ar')) LIKE ?", ["%{$search}%"])
                    ->orWhereRaw("JSON_UNQUOTE(JSON_EXTRACT(name, '$.en')) LIKE ?", ["%{$search}%"])
                    ->orWhere('sku', 'LIKE', "%{$search}%");
            });
        }

        // Status filter
        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        $products = $query->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => $products->items(),
            'meta' => [
                'current_page' => $products->currentPage(),
                'last_page' => $products->lastPage(),
                'per_page' => $products->perPage(),
                'total' => $products->total(),
            ],
        ]);
    }

    /**
     * Store a newly created product.
     */
    public function store(Request $request): JsonResponse
    {
        $supplier = $this->getSupplier($request);
        
        if (!$supplier) {
            return response()->json(['message' => 'Supplier not found'], 404);
        }

        $validated = $request->validate([
            'name' => 'required|array',
            'name.ar' => 'required|string',
            'name.en' => 'nullable|string',
            'sku' => 'required|string|unique:supplier_products,sku',
            'barcode' => 'nullable|string',
            'description' => 'nullable|array',
            'supplier_price' => 'required|numeric|min:0',
            'suggested_retail_price' => 'nullable|numeric|min:0',
            'cost' => 'nullable|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'min_order_quantity' => 'nullable|integer|min:1',
            'main_image' => 'nullable|string',
            'images' => 'nullable|array',
            'brand_id' => 'nullable|exists:brands,id',
            'category' => 'nullable|string',
            'unit' => 'nullable|string',
            'weight' => 'nullable|numeric',
            'dimensions' => 'nullable|array',
            'specifications' => 'nullable|array',
            'status' => 'nullable|in:active,draft,discontinued',
        ]);

        $validated['supplier_id'] = $supplier->id;
        $product = SupplierProduct::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Product created successfully',
            'data' => $product->load('brand'),
        ], 201);
    }

    /**
     * Display the specified product.
     */
    public function show(Request $request, $id): JsonResponse
    {
        $supplier = $this->getSupplier($request);
        
        if (!$supplier) {
            return response()->json(['message' => 'Supplier not found'], 404);
        }

        $product = $supplier->products()->with('brand')->find($id);

        if (!$product) {
            return response()->json(['message' => 'Product not found'], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $product,
        ]);
    }

    /**
     * Update the specified product.
     */
    public function update(Request $request, $id): JsonResponse
    {
        $supplier = $this->getSupplier($request);
        
        if (!$supplier) {
            return response()->json(['message' => 'Supplier not found'], 404);
        }

        $product = $supplier->products()->find($id);

        if (!$product) {
            return response()->json(['message' => 'Product not found'], 404);
        }

        $validated = $request->validate([
            'name' => 'sometimes|array',
            'name.ar' => 'sometimes|string',
            'name.en' => 'nullable|string',
            'sku' => 'sometimes|string|unique:supplier_products,sku,' . $id,
            'barcode' => 'nullable|string',
            'description' => 'nullable|array',
            'supplier_price' => 'sometimes|numeric|min:0',
            'suggested_retail_price' => 'nullable|numeric|min:0',
            'cost' => 'nullable|numeric|min:0',
            'stock' => 'sometimes|integer|min:0',
            'min_order_quantity' => 'nullable|integer|min:1',
            'main_image' => 'nullable|string',
            'images' => 'nullable|array',
            'brand_id' => 'nullable|exists:brands,id',
            'category' => 'nullable|string',
            'unit' => 'nullable|string',
            'weight' => 'nullable|numeric',
            'dimensions' => 'nullable|array',
            'specifications' => 'nullable|array',
            'status' => 'nullable|in:active,draft,discontinued',
        ]);

        $product->update($validated);

        // Sync updates to imported products (user chose option A)
        if ($product->isImported()) {
            $synced = $product->syncToImportedProducts();
        }

        return response()->json([
            'success' => true,
            'message' => 'Product updated successfully',
            'data' => $product->fresh()->load('brand'),
        ]);
    }

    /**
     * Remove the specified product.
     */
    public function destroy(Request $request, $id): JsonResponse
    {
        $supplier = $this->getSupplier($request);
        
        if (!$supplier) {
            return response()->json(['message' => 'Supplier not found'], 404);
        }

        $product = $supplier->products()->find($id);

        if (!$product) {
            return response()->json(['message' => 'Product not found'], 404);
        }

        // Check if product is imported - maybe prevent deletion or just soft delete
        if ($product->isImported()) {
            // Soft delete so imported products still reference it
            $product->delete();
            return response()->json([
                'success' => true,
                'message' => 'Product archived (still referenced by system products)',
            ]);
        }

        $product->forceDelete();

        return response()->json([
            'success' => true,
            'message' => 'Product deleted successfully',
        ]);
    }

    /**
     * Get dashboard stats for supplier
     */
    public function stats(Request $request): JsonResponse
    {
        $supplier = $this->getSupplier($request);
        
        if (!$supplier) {
            return response()->json(['message' => 'Supplier not found'], 404);
        }

        $products = $supplier->products();

        return response()->json([
            'success' => true,
            'data' => [
                'total_products' => $products->count(),
                'active_products' => $products->where('status', 'active')->count(),
                'draft_products' => $products->where('status', 'draft')->count(),
                'total_stock' => $products->sum('stock'),
                'out_of_stock' => $products->where('stock', 0)->count(),
                'imported_products' => $supplier->products()->whereHas('importedProducts')->count(),
            ],
        ]);
    }
}
