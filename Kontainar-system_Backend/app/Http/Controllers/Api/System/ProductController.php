<?php

namespace App\Http\Controllers\Api\System;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\UpdateProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Product::with(['storeType', 'mainCategory', 'subCategory', 'brand']);

        // Search
        if ($request->has('search')) {
            $search = $request->get('search');
            $query->where(function ($q) use ($search) {
                $q->whereRaw("JSON_UNQUOTE(JSON_EXTRACT(name, '$.ar')) LIKE ?", ["%{$search}%"])
                    ->orWhereRaw("JSON_UNQUOTE(JSON_EXTRACT(name, '$.en')) LIKE ?", ["%{$search}%"])
                    ->orWhere('sku', 'LIKE', "%{$search}%")
                    ->orWhere('barcode', 'LIKE', "%{$search}%");
            });
        }

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->get('status'));
        }

        // Filter by enabled
        if ($request->has('enabled')) {
            $query->where('enabled', $request->boolean('enabled'));
        }

        // Filter by store_type_id
        if ($request->has('store_type_id')) {
            $query->where('store_type_id', $request->get('store_type_id'));
        }

        // Filter by main_category_id
        if ($request->has('main_category_id')) {
            $query->where('main_category_id', $request->get('main_category_id'));
        }

        // Filter by brand_id
        if ($request->has('brand_id')) {
            $query->where('brand_id', $request->get('brand_id'));
        }

        // Sort
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');

        // تحويل camelCase إلى snake_case للأعمدة الشائعة
        $columnMap = [
            'updatedAt' => 'updated_at',
            'createdAt' => 'created_at',
            'storeType' => 'store_type_id',
            'mainCategory' => 'main_category_id',
            'subCategory' => 'sub_category_id',
            'brand' => 'brand_id',
        ];

        $sortBy = $columnMap[$sortBy] ?? $sortBy;

        $query->orderBy($sortBy, $sortOrder);

        // Pagination
        $perPage = $request->get('per_page', 15);
        $products = $query->paginate($perPage);

        return ProductResource::collection($products);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreProductRequest $request): JsonResponse
    {
        try {
            DB::beginTransaction();

            $validated = $request->validated();

            // Handle file uploads
            if ($request->hasFile('main_image')) {
                $file = $request->file('main_image');
                $path = $file->store('products', 'public');
                $validated['main_image'] = $path;
            }

            // Handle images array
            if ($request->hasFile('images')) {
                $imagePaths = [];
                foreach ($request->file('images') as $image) {
                    $path = $image->store('products', 'public');
                    $imagePaths[] = $path;
                }
                $validated['images'] = $imagePaths;
            } elseif (isset($validated['images']) && is_array($validated['images'])) {
                // Filter out file objects and keep only strings (base64 or URLs)
                $validated['images'] = array_filter($validated['images'], function ($img) {
                    return is_string($img);
                });
            }

            // Log validated data for debugging (remove in production)
            if (config('app.debug')) {
                Log::info('Creating product with data:', $validated);
            }

            $product = Product::create($validated);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'تم إنشاء المنتج بنجاح',
                'data' => new ProductResource($product->load(['storeType', 'mainCategory', 'subCategory', 'brand'])),
            ], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();
            Log::error('Validation error creating product: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'البيانات المدخلة غير صحيحة',
                'errors' => $e->errors(),
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 422);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error creating product: ' . $e->getMessage());
            Log::error('Stack trace: ' . $e->getTraceAsString());
            Log::error('File: ' . $e->getFile() . ' Line: ' . $e->getLine());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء إنشاء المنتج',
                'error' => config('app.debug') ? $e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine() : 'حدث خطأ أثناء معالجة البيانات',
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id): JsonResponse
    {
        $product = Product::with(['storeType', 'mainCategory', 'subCategory', 'brand'])
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => new ProductResource($product),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateProductRequest $request, string $id): JsonResponse
    {
        try {
            DB::beginTransaction();

            $product = Product::findOrFail($id);
            $validated = $request->validated();

            // Handle file uploads
            if ($request->hasFile('main_image')) {
                // Delete old image if exists
                if ($product->main_image && Storage::disk('public')->exists($product->main_image)) {
                    Storage::disk('public')->delete($product->main_image);
                }
                $file = $request->file('main_image');
                $path = $file->store('products', 'public');
                $validated['main_image'] = $path;
            }

            // Handle images array
            if ($request->hasFile('images')) {
                // Delete old images if exists
                if ($product->images && is_array($product->images)) {
                    foreach ($product->images as $oldImage) {
                        if (is_string($oldImage) && Storage::disk('public')->exists($oldImage)) {
                            Storage::disk('public')->delete($oldImage);
                        }
                    }
                }
                $imagePaths = [];
                foreach ($request->file('images') as $image) {
                    $path = $image->store('products', 'public');
                    $imagePaths[] = $path;
                }
                $validated['images'] = $imagePaths;
            } elseif (isset($validated['images']) && is_array($validated['images'])) {
                // Filter out file objects and keep only strings (base64 or URLs)
                $validated['images'] = array_filter($validated['images'], function ($img) {
                    return is_string($img);
                });
            }

            $product->update($validated);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'تم تحديث المنتج بنجاح',
                'data' => new ProductResource($product->load(['storeType', 'mainCategory', 'subCategory', 'brand'])),
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error updating product: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تحديث المنتج',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id): JsonResponse
    {
        try {
            $product = Product::findOrFail($id);
            $product->delete();

            return response()->json([
                'success' => true,
                'message' => 'تم حذف المنتج بنجاح',
            ]);
        } catch (\Exception $e) {
            Log::error('Error deleting product: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء حذف المنتج',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Search products
     */
    public function search(Request $request): AnonymousResourceCollection
    {
        $query = Product::with(['storeType', 'mainCategory', 'subCategory', 'brand']);

        if ($request->has('q')) {
            $search = $request->get('q');
            $query->where(function ($q) use ($search) {
                $q->whereRaw("JSON_UNQUOTE(JSON_EXTRACT(name, '$.ar')) LIKE ?", ["%{$search}%"])
                    ->orWhereRaw("JSON_UNQUOTE(JSON_EXTRACT(name, '$.en')) LIKE ?", ["%{$search}%"])
                    ->orWhere('sku', 'LIKE', "%{$search}%")
                    ->orWhere('barcode', 'LIKE', "%{$search}%");
            });
        }

        $perPage = $request->get('per_page', 15);
        $products = $query->paginate($perPage);

        return ProductResource::collection($products);
    }

    /**
     * Export products
     */
    public function export(Request $request): JsonResponse
    {
        // TODO: Implement export functionality
        return response()->json([
            'success' => false,
            'message' => 'لم يتم تنفيذ هذه الميزة بعد',
        ], 501);
    }

    /**
     * Import products
     */
    public function import(Request $request): JsonResponse
    {
        try {
            $products = $request->input('products');

            if (!is_array($products) || empty($products)) {
                return response()->json([
                    'success' => false,
                    'message' => 'No products data provided',
                ], 400);
            }

            DB::beginTransaction();
            $count = 0;

            foreach ($products as $data) {
                // Ensure name is an array or valid JSON
                $name = $data['name'] ?? [];
                if (is_string($name)) {
                    // Try to decode or set as 'en' default
                    $decoded = json_decode($name, true);
                    $name = json_last_error() === JSON_ERROR_NONE ? $decoded : ['en' => $name, 'ar' => $name];
                }

                $productData = [
                    'name' => $name,
                    'description' => $data['description'] ?? null,
                    'sku' => $data['sku'] ?? null,
                    'barcode' => $data['barcode'] ?? null,
                    'wholesale_price' => $data['wholesale_price'] ?? 0,
                    'stock' => $data['stock'] ?? 0,
                    'status' => $data['status'] ?? 'draft',
                    'enabled' => true,
                ];

                // Handle Main Category Lookup
                if (isset($data['main_category'])) {
                    $categoryName = trim($data['main_category']);
                    // Simple search by name in JSON (ar or en)
                    $category = \App\Models\Department::where(function ($q) use ($categoryName) {
                        $q->whereRaw("JSON_UNQUOTE(JSON_EXTRACT(name, '$.ar')) = ?", [$categoryName])
                            ->orWhereRaw("JSON_UNQUOTE(JSON_EXTRACT(name, '$.en')) = ?", [$categoryName]);
                    })->first();

                    if ($category) {
                        $productData['main_category_id'] = $category->id;
                    }
                }

                // Handle Brand Lookup
                if (isset($data['brand'])) {
                    $brandName = trim($data['brand']);
                    $brand = \App\Models\Brand::where(function ($q) use ($brandName) {
                        $q->whereRaw("JSON_UNQUOTE(JSON_EXTRACT(name, '$.ar')) = ?", [$brandName])
                            ->orWhereRaw("JSON_UNQUOTE(JSON_EXTRACT(name, '$.en')) = ?", [$brandName]);
                    })->first();

                    if ($brand) {
                        $productData['brand_id'] = $brand->id;
                    }
                }

                // Handle Duplicate SKU
                if (!empty($productData['sku'])) {
                    $existingSku = Product::withTrashed()->where('sku', $productData['sku'])->exists();
                    if ($existingSku) {
                        $originalSku = $productData['sku'];
                        $productData['sku'] = $productData['sku'] . '-copy-' . rand(1000, 9999);
                        $warnings[] = "SKU '{$originalSku}' exists. Renamed to '{$productData['sku']}'";
                    }
                }

                // Handle Duplicate Barcode
                if (!empty($productData['barcode'])) {
                    $existingBarcode = Product::withTrashed()->where('barcode', $productData['barcode'])->exists();
                    if ($existingBarcode) {
                        $originalBarcode = $productData['barcode'];
                        $productData['barcode'] = $productData['barcode'] . '-copy-' . rand(1000, 9999);
                        $warnings[] = "Barcode '{$originalBarcode}' exists. Renamed to '{$productData['barcode']}'";
                    }
                }

                Product::create($productData);
                $count++;
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => "Successfully imported {$count} products",
                'count' => $count,
                'warnings' => $warnings
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Import error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error during import: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get product statistics
     */
    public function statistics(): JsonResponse
    {
        try {
            $total = Product::count();
            $active = Product::where('status', 'active')->count();
            $inactive = Product::where('status', 'inactive')->count();
            $draft = Product::where('status', 'draft')->count();
            $lowStock = Product::whereNotNull('stock')
                ->where('stock', '>', 0)
                ->where('stock', '<', 10)
                ->count();
            $outOfStock = Product::where(function ($query) {
                $query->whereNull('stock')
                    ->orWhere('stock', 0);
            })->count();

            // Additional statistics
            $featured = Product::where('featured', true)->count();
            $totalValue = Product::whereNotNull('cost')
                ->whereNotNull('stock')
                ->selectRaw('SUM(cost * stock) as total')
                ->value('total') ?? 0;

            return response()->json([
                'success' => true,
                'data' => [
                    'total' => $total,
                    'active' => $active,
                    'inactive' => $inactive,
                    'draft' => $draft,
                    'lowStock' => $lowStock,
                    'outOfStock' => $outOfStock,
                    'featured' => $featured,
                    'totalValue' => round($totalValue, 2),
                ],
            ]);
        } catch (\Exception $e) {
            Log::error('Error getting product statistics:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء جلب الإحصائيات',
            ], 500);
        }
    }
}
