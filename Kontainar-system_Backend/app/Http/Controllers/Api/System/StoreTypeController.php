<?php

namespace App\Http\Controllers\Api\System;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreStoreTypeRequest;
use App\Http\Requests\UpdateStoreTypeRequest;
use App\Http\Resources\StoreTypeResource;
use App\Models\StoreType;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class StoreTypeController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = StoreType::query();

        // Filter by enabled
        if ($request->has('enabled')) {
            $query->where('enabled', $request->boolean('enabled'));
        }

        // Search
        if ($request->has('search')) {
            $search = $request->get('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', "%{$search}%")
                    ->orWhere('name_en', 'LIKE', "%{$search}%")
                    ->orWhere('code', 'LIKE', "%{$search}%");
            });
        }

        // Sort
        $sortBy = $request->get('sort_by', 'sort_order');
        $sortOrder = $request->get('sort_order', 'asc');
        $query->orderBy($sortBy, $sortOrder);

        $storeTypes = $query->get();

        return StoreTypeResource::collection($storeTypes);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreStoreTypeRequest $request): JsonResponse
    {
        try {
            DB::beginTransaction();

            $data = $request->validated();

            // Auto-generate code if not provided
            if (empty($data['code']) && !empty($data['name'])) {
                $data['code'] = Str::slug($data['name'], '_');
            }

            $storeType = StoreType::create($data);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'تم إنشاء نوع المتجر بنجاح',
                'data' => new StoreTypeResource($storeType),
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error creating store type: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء إنشاء نوع المتجر',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id): JsonResponse
    {
        $storeType = StoreType::findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => new StoreTypeResource($storeType),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateStoreTypeRequest $request, string $id): JsonResponse
    {
        try {
            DB::beginTransaction();

            $storeType = StoreType::findOrFail($id);
            $storeType->update($request->validated());

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'تم تحديث نوع المتجر بنجاح',
                'data' => new StoreTypeResource($storeType),
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error updating store type: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تحديث نوع المتجر',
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
            $storeType = StoreType::findOrFail($id);
            $storeType->delete();

            return response()->json([
                'success' => true,
                'message' => 'تم حذف نوع المتجر بنجاح',
            ]);
        } catch (\Exception $e) {
            Log::error('Error deleting store type: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء حذف نوع المتجر',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get active store types only
     */
    public function active(): JsonResponse
    {
        $storeTypes = StoreType::where('enabled', true)
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'success' => true,
            'data' => StoreTypeResource::collection($storeTypes),
        ]);
    }
}
