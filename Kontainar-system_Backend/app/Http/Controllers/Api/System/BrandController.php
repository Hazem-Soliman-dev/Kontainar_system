<?php

namespace App\Http\Controllers\Api\System;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreBrandRequest;
use App\Http\Requests\UpdateBrandRequest;
use App\Http\Resources\BrandResource;
use App\Models\Brand;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class BrandController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Brand::query();

        // Filter by enabled
        if ($request->has('enabled')) {
            $query->where('enabled', $request->boolean('enabled'));
        }

        // Search
        if ($request->has('search')) {
            $search = $request->get('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', "%{$search}%")
                    ->orWhere('name_en', 'LIKE', "%{$search}%");
            });
        }

        // Sort
        $sortBy = $request->get('sort_by', 'sort_order');
        $sortOrder = $request->get('sort_order', 'asc');
        $query->orderBy($sortBy, $sortOrder);

        $brands = $query->get();

        return BrandResource::collection($brands);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreBrandRequest $request): JsonResponse
    {
        try {
            DB::beginTransaction();

            $validatedData = $request->validated();

            // معالجة الصورة
            if ($request->hasFile('logo')) {
                $file = $request->file('logo');
                $path = $file->store('brands', 'public');
                $validatedData['logo'] = $path;
            }
            // Logic for Base64 string decoding removed to allow direct Base64 storage
            // This aligns with ProductController behavior and fixes server display issues

            // Ensure enabled is boolean/integer
            if (isset($validatedData['enabled'])) {
                $validatedData['enabled'] = filter_var($validatedData['enabled'], FILTER_VALIDATE_BOOLEAN);
            }

            $brand = Brand::create($validatedData);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'تم إنشاء العلامة التجارية بنجاح',
                'data' => new BrandResource($brand),
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error creating brand: ' . $e->getMessage());
            Log::error('Stack trace: ' . $e->getTraceAsString());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء إنشاء العلامة التجارية',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id): JsonResponse
    {
        $brand = Brand::findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => new BrandResource($brand),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateBrandRequest $request, string $id): JsonResponse
    {
        try {
            DB::beginTransaction();

            $brand = Brand::findOrFail($id);
            $validatedData = $request->validated();

            // معالجة الصورة
            if ($request->hasFile('logo')) {
                // حذف الصورة القديمة إذا كانت موجودة
                if ($brand->logo && !filter_var($brand->logo, FILTER_VALIDATE_URL)) {
                    Storage::disk('public')->delete($brand->logo);
                }
                $file = $request->file('logo');
                $path = $file->store('brands', 'public');
                $validatedData['logo'] = $path;
            }

            // Logic for Base64 string decoding removed to allow direct Base64 storage

            if (isset($validatedData['logo']) && empty($validatedData['logo'])) {
                // إذا كانت الصورة فارغة، حذف الصورة القديمة
                if ($brand->logo && !filter_var($brand->logo, FILTER_VALIDATE_URL)) {
                    Storage::disk('public')->delete($brand->logo);
                }
                $validatedData['logo'] = null;
            }

            // Ensure enabled is boolean/integer
            if (isset($validatedData['enabled'])) {
                $validatedData['enabled'] = filter_var($validatedData['enabled'], FILTER_VALIDATE_BOOLEAN);
            }

            $brand->update($validatedData);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'تم تحديث العلامة التجارية بنجاح',
                'data' => new BrandResource($brand),
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error updating brand: ' . $e->getMessage());
            Log::error('Stack trace: ' . $e->getTraceAsString());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تحديث العلامة التجارية',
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
            $brand = Brand::findOrFail($id);
            // استخدام forceDelete() للحذف الفعلي من قاعدة البيانات
            $brand->forceDelete();

            return response()->json([
                'success' => true,
                'message' => 'تم حذف العلامة التجارية بنجاح',
            ]);
        } catch (\Exception $e) {
            Log::error('Error deleting brand: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء حذف العلامة التجارية',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get active brands only
     */
    public function active(): AnonymousResourceCollection
    {
        $brands = Brand::where('enabled', true)
            ->orderBy('sort_order')
            ->get();

        return BrandResource::collection($brands);
    }

    /**
     * Upload brand logo
     */
    public function uploadLogo(Request $request, string $id): JsonResponse
    {
        $request->validate([
            'logo' => 'required|string', // base64 image
        ]);

        try {
            $brand = Brand::findOrFail($id);
            $brand->update(['logo' => $request->get('logo')]);

            return response()->json([
                'success' => true,
                'message' => 'تم رفع الشعار بنجاح',
                'data' => new BrandResource($brand),
            ]);
        } catch (\Exception $e) {
            Log::error('Error uploading brand logo: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء رفع الشعار',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }
}
