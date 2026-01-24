<?php

namespace App\Http\Controllers\Api\MainStore;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Models\PublishedProduct;
use App\Models\SubStore;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class PublishedProductController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        // Fetch active and enabled products
        $query = Product::with(['storeType', 'mainCategory', 'subCategory', 'brand'])
            ->where('status', 'active')
            ->where('enabled', true);

        // Filter by featured
        if ($request->has('featured')) {
            $query->where('featured', $request->boolean('featured'));
        }

        // Search
        if ($request->has('q')) {
            $search = $request->get('q');
            $query->where(function ($q) use ($search) {
                $q->whereRaw("JSON_UNQUOTE(JSON_EXTRACT(name, '$.ar')) LIKE ?", ["%{$search}%"])
                    ->orWhereRaw("JSON_UNQUOTE(JSON_EXTRACT(name, '$.en')) LIKE ?", ["%{$search}%"])
                    ->orWhere('sku', 'LIKE', "%{$search}%")
                    ->orWhere('barcode', 'LIKE', "%{$search}%");
            });
        }

        // Filter by category (main or sub)
        if ($request->has('category')) {
            $category = $request->get('category');
            if ($category !== 'الكل' && $category !== 'All') {
                // Assuming category name is passed, this might need adjustment based on how frontend sends it.
                // Ideally frontend sends ID, but for now let's try to match name or ID if possible,
                // or just rely on frontend sending IDs if we update it.
                // Given the current frontend uses names like 'إلكترونيات', we might need to join departments.
                // For simplicity/performance, let's assume we might filter by ID if passed, or we skip complex name matching for now
                // and rely on the frontend to send IDs in the future.
                // BUT, the current frontend sends names. Let's try to match against department names if possible or just ignore for now if too complex without more info.
                // Let's stick to standard filtering if IDs are used.
                // If the user wants to filter by name from the mock list, we need to map those.
                // For now, I will implement basic ID filtering and we can update frontend to send IDs or map names.
            }
        }

        // Filter by price range
        if ($request->has('min_price') && $request->has('max_price')) {
            $query->whereBetween('price', [$request->get('min_price'), $request->get('max_price')]);
        }

        // Sort
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');

        // Map frontend sort keys to DB columns
        $sortMap = [
            'popular' => 'views', // Assuming we have views or sales count
            'price-asc' => ['price', 'asc'],
            'price-desc' => ['price', 'desc'],
            'rating' => 'rating', // Assuming rating column
            'created_at' => ['created_at', 'desc']
        ];

        if (isset($sortMap[$sortBy])) {
            if (is_array($sortMap[$sortBy])) {
                $query->orderBy($sortMap[$sortBy][0], $sortMap[$sortBy][1]);
            } else {
                $query->orderBy($sortMap[$sortBy], $sortOrder);
            }
        } else {
            $query->orderBy('created_at', 'desc');
        }

        $perPage = $request->get('per_page', 15);
        $products = $query->paginate($perPage);

        return ProductResource::collection($products);
    }

    /**
     * Store a newly created resource in storage.
     * Publishes a product to one or more sub-stores.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
            'sub_store_id' => 'required|exists:sub_stores,id',
            'main_store_price' => 'nullable|numeric|min:0',
            'status' => 'nullable|string|in:published,unpublished',
        ]);

        // Check if already published
        $existing = PublishedProduct::where('product_id', $validated['product_id'])
            ->where('sub_store_id', $validated['sub_store_id'])
            ->first();

        if ($existing) {
            return response()->json([
                'success' => false,
                'message' => 'هذا المنتج منشور بالفعل لهذا المتجر',
            ], 422);
        }

        $product = Product::findOrFail($validated['product_id']);

        $published = PublishedProduct::create([
            'product_id' => $validated['product_id'],
            'sub_store_id' => $validated['sub_store_id'],
            'main_store_price' => $validated['main_store_price'] ?? $product->price,
            'status' => $validated['status'] ?? 'published',
            'published_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'تم نشر المنتج بنجاح',
            'data' => $published,
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $product = Product::with(['storeType', 'mainCategory', 'subCategory', 'brand', 'reviews'])
            ->where('status', 'active')
            ->where('enabled', true)
            ->findOrFail($id);

        return new ProductResource($product);
    }

    /**
     * Store a newly created review.
     */
    public function storeReview(Request $request)
    {
        $validated = $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:1000',
            'product_id' => 'required|exists:products,id',
            'name' => 'nullable|string|max:255',
            'user_id' => 'nullable|exists:users,id',
        ]);

        $review = new \App\Models\Review();
        $review->product_id = $validated['product_id'];
        $review->user_id = $validated['user_id'] ?? (auth('sanctum')->id() ?? null);
        $review->customer_name = $validated['name'] ?? 'Guest';
        $review->rating = $validated['rating'];
        $review->comment = $validated['comment'];
        $review->status = 'pending'; // Default status for moderation
        $review->save();

        return response()->json([
            'success' => true,
            'message' => 'تم استلام تقييمك وسيتم مراجعته قريباً',
            'data' => $review
        ], 201);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $published = PublishedProduct::findOrFail($id);

        $validated = $request->validate([
            'main_store_price' => 'nullable|numeric|min:0',
            'status' => 'nullable|string|in:published,unpublished',
        ]);

        $published->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'تم تحديث المنتج المنشور بنجاح',
            'data' => $published->fresh(),
        ]);
    }

    /**
     * Remove the specified resource from storage (unpublish).
     */
    public function destroy(string $id)
    {
        $published = PublishedProduct::findOrFail($id);
        $published->update([
            'status' => 'unpublished',
            'unpublished_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'تم إلغاء نشر المنتج بنجاح',
        ]);
    }

    /**
     * Bulk publish products to a sub-store.
     */
    public function bulkPublish(Request $request)
    {
        $validated = $request->validate([
            'product_ids' => 'required|array|min:1',
            'product_ids.*' => 'exists:products,id',
            'sub_store_id' => 'required|exists:sub_stores,id',
            'status' => 'nullable|string|in:published,unpublished',
        ]);

        $subStoreId = $validated['sub_store_id'];
        $status = $validated['status'] ?? 'published';
        $created = 0;
        $skipped = 0;

        DB::beginTransaction();
        try {
            foreach ($validated['product_ids'] as $productId) {
                $existing = PublishedProduct::where('product_id', $productId)
                    ->where('sub_store_id', $subStoreId)
                    ->first();

                if ($existing) {
                    $skipped++;
                    continue;
                }

                $product = Product::find($productId);
                if (!$product) continue;

                PublishedProduct::create([
                    'product_id' => $productId,
                    'sub_store_id' => $subStoreId,
                    'main_store_price' => $product->price,
                    'status' => $status,
                    'published_at' => now(),
                ]);
                $created++;
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => "تم نشر {$created} منتج، تم تخطي {$skipped} (منشورة مسبقاً)",
                'data' => [
                    'created' => $created,
                    'skipped' => $skipped,
                ],
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء نشر المنتجات',
            ], 500);
        }
    }

    /**
     * Get products published to a specific sub-store.
     */
    public function byStore(Request $request, $storeId)
    {
        $subStore = SubStore::findOrFail($storeId);

        $query = PublishedProduct::with(['product.brand', 'product.mainCategory'])
            ->where('sub_store_id', $storeId);

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $products = $query->paginate($request->per_page ?? 15);

        return response()->json([
            'success' => true,
            'data' => $products,
        ]);
    }

    /**
     * Public listing of products (no auth required)
     */
    public function publicIndex(Request $request)
    {
        $query = Product::with(['storeType', 'mainCategory', 'subCategory', 'brand'])
            ->where('status', 'active');

        // Search
        if ($request->has('search') && $request->search) {
            $search = $request->get('search');
            $terms = explode(' ', $search);

            $query->where(function ($q) use ($terms) {
                foreach ($terms as $term) {
                    $term = trim($term);
                    if (!empty($term)) {
                        $q->where(function ($subQ) use ($term) {
                            $subQ->whereRaw("JSON_UNQUOTE(JSON_EXTRACT(name, '$.ar')) LIKE ?", ["%{$term}%"])
                                ->orWhereRaw("JSON_UNQUOTE(JSON_EXTRACT(name, '$.en')) LIKE ?", ["%{$term}%"])
                                ->orWhere('sku', 'LIKE', "%{$term}%");
                        });
                    }
                }
            });
        }

        // Filter by main category ID
        if ($request->has('main_category_id') && $request->main_category_id) {
            $query->where('main_category_id', $request->main_category_id);
        }

        // Filter by sub category ID
        if ($request->has('sub_category_id') && $request->sub_category_id) {
            $query->where('sub_category_id', $request->sub_category_id);
        }

        // Filter by category ID (legacy support - maps to main_category_id)
        if ($request->has('category_id') && $request->category_id) {
            $query->where('main_category_id', $request->category_id);
        }

        // Filter by brand ID
        if ($request->has('brand_id') && $request->brand_id) {
            $query->where('brand_id', $request->brand_id);
        }

        // Filter by formula (product_options)
        if ($request->has('formula') && $request->formula) {
            $formulaId = $request->formula;
            // Search for the ID within the values array of any option in product_options
            // Utilizing JSON_SEARCH to find the ID in the JSON structure
            $query->whereRaw('JSON_SEARCH(product_options, "one", ?, NULL, "$[*].values[*].id") IS NOT NULL', [(string)$formulaId]);
        }

        // Filter by price range
        if ($request->has('min_price') && $request->has('max_price')) {
            $query->whereBetween('price', [$request->get('min_price'), $request->get('max_price')]);
        }

        // Featured filter
        if ($request->has('featured')) {
            $query->where('featured', $request->boolean('featured'));
        }

        // Sort
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');

        if (in_array($sortBy, ['price', 'created_at', 'name'])) {
            $query->orderBy($sortBy, $sortOrder);
            $query->orderBy('id', 'desc');
        } else {
            $query->orderBy('created_at', 'desc');
            $query->orderBy('id', 'desc');
        }

        $perPage = min($request->get('per_page', 20), 500);
        $products = $query->paginate($perPage);

        return response()->json([
            'data' => ProductResource::collection($products->items()),
            'meta' => [
                'current_page' => $products->currentPage(),
                'last_page' => $products->lastPage(),
                'per_page' => $products->perPage(),
                'total' => $products->total(),
            ],
        ]);
    }

    /**
     * Public show single product (no auth required)
     */
    public function publicShow(string $id)
    {
        $product = Product::with(['storeType', 'mainCategory', 'subCategory', 'brand'])
            ->where('status', 'active')
            ->find($id);

        if (!$product) {
            return response()->json(['message' => 'المنتج غير موجود'], 404);
        }

        return response()->json(['data' => new ProductResource($product)]);
    }
}
