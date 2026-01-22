<?php

namespace App\Http\Controllers\Api\MainStore;

use App\Http\Controllers\Controller;
use App\Models\Supplier;
use App\Models\SupplierProduct;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class SupplierProductController extends Controller
{
    /**
     * List all suppliers
     */
    public function suppliers(Request $request): JsonResponse
    {
        $query = Supplier::active();

        if ($request->has('search')) {
            $search = $request->get('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', "%{$search}%")
                    ->orWhere('company_name', 'LIKE', "%{$search}%")
                    ->orWhere('email', 'LIKE', "%{$search}%");
            });
        }

        $suppliers = $query->withCount('products')
            ->orderBy('company_name')
            ->paginate($request->get('per_page', 20));

        return response()->json([
            'success' => true,
            'data' => $suppliers->items(),
            'meta' => [
                'current_page' => $suppliers->currentPage(),
                'last_page' => $suppliers->lastPage(),
                'per_page' => $suppliers->perPage(),
                'total' => $suppliers->total(),
            ],
        ]);
    }

    /**
     * List products from a specific supplier (for Main Store to browse)
     */
    public function index(Request $request, $supplierId): JsonResponse
    {
        $supplier = Supplier::active()->find($supplierId);

        if (!$supplier) {
            return response()->json(['message' => 'Supplier not found'], 404);
        }

        $query = $supplier->products()->active()->with('brand');

        // Search
        if ($request->has('search')) {
            $search = $request->get('search');
            $query->where(function ($q) use ($search) {
                $q->whereRaw("JSON_UNQUOTE(JSON_EXTRACT(name, '$.ar')) LIKE ?", ["%{$search}%"])
                    ->orWhereRaw("JSON_UNQUOTE(JSON_EXTRACT(name, '$.en')) LIKE ?", ["%{$search}%"])
                    ->orWhere('sku', 'LIKE', "%{$search}%");
            });
        }

        // Category filter
        if ($request->has('category')) {
            $query->where('category', $request->category);
        }

        $products = $query->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 15));

        // Add imported status to each product
        $products->getCollection()->transform(function ($product) {
            $product->is_imported = $product->isImported();
            $product->imported_count = $product->importedProducts()->count();
            return $product;
        });

        return response()->json([
            'success' => true,
            'data' => $products->items(),
            'meta' => [
                'current_page' => $products->currentPage(),
                'last_page' => $products->lastPage(),
                'per_page' => $products->perPage(),
                'total' => $products->total(),
            ],
            'supplier' => [
                'id' => $supplier->id,
                'name' => $supplier->name,
                'company_name' => $supplier->company_name,
            ],
        ]);
    }

    /**
     * Get a specific supplier product details
     */
    public function show($supplierId, $productId): JsonResponse
    {
        $supplier = Supplier::active()->find($supplierId);

        if (!$supplier) {
            return response()->json(['message' => 'Supplier not found'], 404);
        }

        $product = $supplier->products()->with('brand')->find($productId);

        if (!$product) {
            return response()->json(['message' => 'Product not found'], 404);
        }

        $product->is_imported = $product->isImported();
        $product->imported_count = $product->importedProducts()->count();

        return response()->json([
            'success' => true,
            'data' => $product,
            'supplier' => [
                'id' => $supplier->id,
                'name' => $supplier->name,
                'company_name' => $supplier->company_name,
            ],
        ]);
    }

    /**
     * Import a supplier product into the system catalog
     */
    public function import(Request $request, $supplierId, $productId): JsonResponse
    {
        $supplier = Supplier::active()->find($supplierId);

        if (!$supplier) {
            return response()->json(['message' => 'Supplier not found'], 404);
        }

        $supplierProduct = $supplier->products()->active()->find($productId);

        if (!$supplierProduct) {
            return response()->json(['message' => 'Product not found'], 404);
        }

        // Check if already imported
        if ($supplierProduct->isImported()) {
            return response()->json([
                'success' => false,
                'message' => 'This product has already been imported',
                'data' => $supplierProduct->importedProducts()->first(),
            ], 422);
        }

        // Import the product
        $user = $request->user();
        $systemProduct = $supplierProduct->importToSystem($user->id);

        return response()->json([
            'success' => true,
            'message' => 'Product imported successfully',
            'data' => $systemProduct->load(['brand', 'supplierProduct.supplier']),
        ], 201);
    }

    /**
     * Bulk import multiple products from a supplier
     */
    public function bulkImport(Request $request, $supplierId): JsonResponse
    {
        $supplier = Supplier::active()->find($supplierId);

        if (!$supplier) {
            return response()->json(['message' => 'Supplier not found'], 404);
        }

        $validated = $request->validate([
            'product_ids' => 'required|array|min:1',
            'product_ids.*' => 'integer|exists:supplier_products,id',
        ]);

        $user = $request->user();
        $imported = [];
        $skipped = [];

        foreach ($validated['product_ids'] as $productId) {
            $supplierProduct = $supplier->products()->active()->find($productId);

            if (!$supplierProduct) {
                $skipped[] = ['id' => $productId, 'reason' => 'Not found'];
                continue;
            }

            if ($supplierProduct->isImported()) {
                $skipped[] = ['id' => $productId, 'reason' => 'Already imported'];
                continue;
            }

            $systemProduct = $supplierProduct->importToSystem($user->id);
            $imported[] = $systemProduct;
        }

        return response()->json([
            'success' => true,
            'message' => count($imported) . ' products imported, ' . count($skipped) . ' skipped',
            'data' => [
                'imported' => $imported,
                'skipped' => $skipped,
            ],
        ]);
    }
}
