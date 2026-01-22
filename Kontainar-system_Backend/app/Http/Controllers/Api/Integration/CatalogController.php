<?php

namespace App\Http\Controllers\Api\Integration;

use App\Http\Controllers\Controller;
use App\Models\SubStore;
use App\Models\Product;
use App\Models\PublishedProduct;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class CatalogController extends Controller
{
    /**
     * Export products for a specific sub-store tenant.
     *
     * @param Request $request
     * @param string $tenantId The tenant ID (sub-store code or domain)
     * @return \Illuminate\Http\JsonResponse
     */
    public function index(Request $request, $tenantId)
    {
        // 1. Validate Tenant & Auth
        // In a real middleware, we would check the token.
        // For now, we assume middleware handles security or we check it here briefly.
        $subStore = SubStore::where('code', $tenantId)->first();

        if (!$subStore) {
            return response()->json(['error' => 'Tenant not found'], 404);
        }

        // Verify Token (Simple check if passed in header)
        $token = $request->header('X-Tenant-Token');
        if ($subStore->api_token && $token !== $subStore->api_token) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        // 2. Fetch Products
        // Logic: Get products published to this store.
        // Assuming PublishedProduct links Product to SubStore
        
        $query = PublishedProduct::with(['product' => function($q) {
            $q->select('id', 'name', 'description', 'sku', 'branch_price', 'stock', 'updated_at', 'main_image');
        }])
        ->where('sub_store_id', $subStore->id)
        ->where('status', 'published'); // Assuming there's a status

        // Filter by 'since' timestamp for delta sync
        if ($request->has('since')) {
            $since = $request->input('since');
            $query->where('updated_at', '>', $since);
        }

        $publishedProducts = $query->paginate(50); // Pagination is good practice

        // 3. Transform Data
        $data = $publishedProducts->map(function ($item) {
            $product = $item->product;
            if (!$product) return null;

            return [
                'erp_product_id' => (string) $product->id,
                'sku' => $product->sku,
                'name' => [
                    'en' => $product->name['en'] ?? '',
                    'ar' => $product->name['ar'] ?? '',
                ],
                'description' => [
                    'en' => $product->description['en'] ?? '',
                    'ar' => $product->description['ar'] ?? '',
                ],
                'price' => (float) ($item->main_store_price ?? $product->branch_price), // Map to correct price column
                'stock' => (int) $product->stock,
                'image' => $product->main_image,
                'updated_at' => $product->updated_at->toIso8601String(),
            ];
        })->filter();

        return response()->json([
            'data' => $data->values(),
            'meta' => [
                'current_page' => $publishedProducts->currentPage(),
                'last_page' => $publishedProducts->lastPage(),
                'total' => $publishedProducts->total(),
            ]
        ]);
    }
}
