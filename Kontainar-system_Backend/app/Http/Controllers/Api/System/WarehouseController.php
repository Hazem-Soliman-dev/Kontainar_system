<?php

namespace App\Http\Controllers\Api\System;

use App\Http\Controllers\Controller;
use App\Models\Warehouse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class WarehouseController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $query = Warehouse::query();

            // Search
            if ($request->has('search')) {
                $search = $request->get('search');
                $query->where(function ($q) use ($search) {
                    $q->whereRaw("JSON_UNQUOTE(JSON_EXTRACT(name, '$.ar')) LIKE ?", ["%{$search}%"])
                        ->orWhereRaw("JSON_UNQUOTE(JSON_EXTRACT(name, '$.en')) LIKE ?", ["%{$search}%"])
                        ->orWhere('code', 'LIKE', "%{$search}%")
                        ->orWhere('city', 'LIKE', "%{$search}%");
                });
            }

            // Filter by status
            if ($request->has('status')) {
                $query->where('status', $request->get('status'));
            }

            // Filter by type
            if ($request->has('type')) {
                $query->where('type', $request->get('type'));
            }

            // Sort
            $sortBy = $request->get('sort_by', 'created_at');
            $sortOrder = $request->get('sort_order', 'desc');
            $query->orderBy($sortBy, $sortOrder);

            // Pagination
            $perPage = $request->get('per_page', 15);
            $warehouses = $query->paginate($perPage);

            return response()->json([
                'success' => true,
                'data' => $warehouses->items(),
                'pagination' => [
                    'current_page' => $warehouses->currentPage(),
                    'last_page' => $warehouses->lastPage(),
                    'per_page' => $warehouses->perPage(),
                    'total' => $warehouses->total(),
                ],
                'message' => 'تم جلب المستودعات بنجاح',
            ]);
        } catch (\Exception $e) {
            Log::error('Error fetching warehouses: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء جلب المستودعات',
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
                'name' => 'required|array',
                'name.ar' => 'required|string',
                'name.en' => 'required|string',
                'code' => 'required|string|unique:warehouses,code',
                'type' => 'required|in:main,secondary,industrial,specialized,temporary',
                'status' => 'nullable|in:active,inactive,maintenance',
                'city' => 'nullable|string',
                'region' => 'nullable|string',
                'country' => 'nullable|string',
                'manager' => 'nullable|string',
                'manager_email' => 'nullable|email',
                'manager_phone' => 'nullable|string',
                'capacity' => 'nullable|integer|min:0',
            ]);

            $validated['created_by'] = Auth::id();
            $warehouse = Warehouse::create($validated);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'تم إنشاء المستودع بنجاح',
                'data' => $warehouse,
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
            Log::error('Error creating warehouse: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء إنشاء المستودع',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id): JsonResponse
    {
        try {
            $warehouse = Warehouse::findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $warehouse,
                'message' => 'تم جلب المستودع بنجاح',
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'المستودع غير موجود',
            ], 404);
        } catch (\Exception $e) {
            Log::error('Error fetching warehouse: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء جلب المستودع',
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

            $warehouse = Warehouse::findOrFail($id);

            $validated = $request->validate([
                'name' => 'sometimes|array',
                'name.ar' => 'required_with:name|string',
                'name.en' => 'required_with:name|string',
                'code' => 'sometimes|string|unique:warehouses,code,' . $id,
                'type' => 'sometimes|in:main,secondary,industrial,specialized,temporary',
                'status' => 'nullable|in:active,inactive,maintenance',
                'city' => 'nullable|string',
                'region' => 'nullable|string',
                'country' => 'nullable|string',
                'manager' => 'nullable|string',
                'manager_email' => 'nullable|email',
                'manager_phone' => 'nullable|string',
                'capacity' => 'nullable|integer|min:0',
            ]);

            $warehouse->update($validated);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'تم تحديث المستودع بنجاح',
                'data' => $warehouse->fresh(),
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
                'message' => 'المستودع غير موجود',
            ], 404);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error updating warehouse: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تحديث المستودع',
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
            $warehouse = Warehouse::findOrFail($id);
            $warehouse->delete();

            return response()->json([
                'success' => true,
                'message' => 'تم حذف المستودع بنجاح',
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'المستودع غير موجود',
            ], 404);
        } catch (\Exception $e) {
            Log::error('Error deleting warehouse: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء حذف المستودع',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get active warehouses
     */
    public function active(): JsonResponse
    {
        try {
            $warehouses = Warehouse::where('status', 'active')->get();

            return response()->json([
                'success' => true,
                'data' => $warehouses,
                'message' => 'تم جلب المستودعات النشطة بنجاح',
            ]);
        } catch (\Exception $e) {
            Log::error('Error fetching active warehouses: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء جلب المستودعات النشطة',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }
}
