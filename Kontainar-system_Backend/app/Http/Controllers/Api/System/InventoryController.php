<?php

namespace App\Http\Controllers\Api\System;

use App\Http\Controllers\Controller;
use App\Models\Inventory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class InventoryController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $query = Inventory::with(['product', 'warehouse']);

            // Filter by warehouse
            if ($request->has('warehouseId')) {
                $query->where('warehouse_id', $request->get('warehouseId'));
            }

            // Filter by product
            if ($request->has('productId')) {
                $query->where('product_id', $request->get('productId'));
            }

            // Filter by status
            if ($request->has('status')) {
                $query->where('status', $request->get('status'));
            }

            // Search
            if ($request->has('search')) {
                $search = $request->get('search');
                $query->whereHas('product', function ($q) use ($search) {
                    $q->whereRaw("JSON_UNQUOTE(JSON_EXTRACT(name, '$.ar')) LIKE ?", ["%{$search}%"])
                        ->orWhereRaw("JSON_UNQUOTE(JSON_EXTRACT(name, '$.en')) LIKE ?", ["%{$search}%"])
                        ->orWhere('sku', 'LIKE', "%{$search}%");
                });
            }

            // Sort
            $sortBy = $request->get('sort_by', 'created_at');
            $sortOrder = $request->get('sort_order', 'desc');
            $query->orderBy($sortBy, $sortOrder);

            // Pagination
            $perPage = $request->get('per_page', 15);
            $inventory = $query->paginate($perPage);

            return response()->json([
                'success' => true,
                'data' => $inventory->items(),
                'pagination' => [
                    'current_page' => $inventory->currentPage(),
                    'last_page' => $inventory->lastPage(),
                    'per_page' => $inventory->perPage(),
                    'total' => $inventory->total(),
                ],
                'message' => 'تم جلب المخزون بنجاح',
            ]);
        } catch (\Exception $e) {
            Log::error('Error fetching inventory: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء جلب المخزون',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        try {
            DB::beginTransaction();

            $validated = $request->validate([
                'product_id' => 'required|exists:products,id',
                'warehouse_id' => 'required|exists:warehouses,id',
                'quantity' => 'required|integer|min:0',
                'min_quantity' => 'nullable|integer|min:0',
                'max_quantity' => 'nullable|integer|min:0',
                'cost' => 'nullable|numeric|min:0',
                'price' => 'nullable|numeric|min:0',
                'location' => 'nullable|string',
                'barcode' => 'nullable|string',
            ]);

            // Check if inventory already exists for this product and warehouse
            $existing = Inventory::where('product_id', $validated['product_id'])
                ->where('warehouse_id', $validated['warehouse_id'])
                ->first();

            if ($existing) {
                return response()->json([
                    'success' => false,
                    'message' => 'عنصر المخزون موجود بالفعل لهذا المنتج في هذا المستودع',
                ], 422);
            }

            // Update status based on quantity
            $validated['status'] = $this->calculateStatus($validated['quantity'], $validated['min_quantity'] ?? 0);
            $validated['last_updated_at'] = now();

            $inventory = Inventory::create($validated);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'تم إنشاء عنصر المخزون بنجاح',
                'data' => $inventory->load(['product', 'warehouse']),
            ], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'البيانات المدخلة غير صحيحة',
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error creating inventory: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء إنشاء عنصر المخزون',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    private function calculateStatus($quantity, $minQuantity): string
    {
        if ($quantity === 0) {
            return 'out_of_stock';
        } elseif ($quantity <= $minQuantity) {
            return 'low_stock';
        }
        return 'available';
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id): JsonResponse
    {
        try {
            $inventory = Inventory::with(['product', 'warehouse'])->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $inventory,
                'message' => 'تم جلب عنصر المخزون بنجاح',
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'عنصر المخزون غير موجود',
            ], 404);
        } catch (\Exception $e) {
            Log::error('Error fetching inventory: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء جلب عنصر المخزون',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id): JsonResponse
    {
        try {
            DB::beginTransaction();

            $inventory = Inventory::findOrFail($id);

            $validated = $request->validate([
                'quantity' => 'sometimes|integer|min:0',
                'min_quantity' => 'nullable|integer|min:0',
                'max_quantity' => 'nullable|integer|min:0',
                'cost' => 'nullable|numeric|min:0',
                'price' => 'nullable|numeric|min:0',
                'location' => 'nullable|string',
                'barcode' => 'nullable|string',
            ]);

            // Update status based on quantity
            if (isset($validated['quantity'])) {
                $validated['status'] = $this->calculateStatus(
                    $validated['quantity'],
                    $validated['min_quantity'] ?? $inventory->min_quantity
                );
                $validated['last_updated_at'] = now();
            }

            $inventory->update($validated);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'تم تحديث عنصر المخزون بنجاح',
                'data' => $inventory->fresh()->load(['product', 'warehouse']),
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'البيانات المدخلة غير صحيحة',
                'errors' => $e->errors(),
            ], 422);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'عنصر المخزون غير موجود',
            ], 404);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error updating inventory: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تحديث عنصر المخزون',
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
            $inventory = Inventory::findOrFail($id);
            $inventory->delete();

            return response()->json([
                'success' => true,
                'message' => 'تم حذف عنصر المخزون بنجاح',
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'عنصر المخزون غير موجود',
            ], 404);
        } catch (\Exception $e) {
            Log::error('Error deleting inventory: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء حذف عنصر المخزون',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get inventory by warehouse
     */
    public function getByWarehouse(string $warehouseId): JsonResponse
    {
        try {
            $inventory = Inventory::with(['product'])
                ->where('warehouse_id', $warehouseId)
                ->get();

            return response()->json([
                'success' => true,
                'data' => $inventory,
                'message' => 'تم جلب المخزون بنجاح',
            ]);
        } catch (\Exception $e) {
            Log::error('Error fetching inventory by warehouse: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء جلب المخزون',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get inventory by product
     */
    public function getByProduct(string $productId): JsonResponse
    {
        try {
            $inventory = Inventory::with(['warehouse'])
                ->where('product_id', $productId)
                ->get();

            return response()->json([
                'success' => true,
                'data' => $inventory,
                'message' => 'تم جلب المخزون بنجاح',
            ]);
        } catch (\Exception $e) {
            Log::error('Error fetching inventory by product: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء جلب المخزون',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }
}
