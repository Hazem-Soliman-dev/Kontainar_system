<?php

namespace App\Http\Controllers\Api\System;

use App\Helpers\ImageHelper;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreDepartmentRequest;
use App\Http\Requests\UpdateDepartmentRequest;
use App\Http\Resources\DepartmentResource;
use App\Models\Department;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class DepartmentController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Department::with(['parent', 'storeType', 'subDepartments']);

        // Filter by type
        if ($request->has('type')) {
            $type = $request->get('type');
            if ($type === 'main') {
                $query->whereNull('parent_id');
            } elseif ($type === 'sub') {
                $query->whereNotNull('parent_id');
            }
        }

        // Filter by store_type_id
        if ($request->has('store_type_id')) {
            $query->where('store_type_id', $request->get('store_type_id'));
        }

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

        $departments = $query->get();

        return DepartmentResource::collection($departments);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreDepartmentRequest $request): JsonResponse
    {
        try {
            // تسجيل البيانات المستلمة للتشخيص
            Log::info('=== Department Store Request ===');
            Log::info('Request Method: ' . $request->method());
            Log::info('Request Content-Type: ' . $request->header('Content-Type'));
            Log::info('All Request Data: ' . json_encode($request->all(), JSON_UNESCAPED_UNICODE));
            Log::info('Request Input: ' . json_encode($request->input(), JSON_UNESCAPED_UNICODE));
            Log::info('Request has name: ' . ($request->has('name') ? 'YES' : 'NO'));
            Log::info('Request name value: ' . ($request->input('name') ?? 'NULL'));
            Log::info('Request has type: ' . ($request->has('type') ? 'YES' : 'NO'));
            Log::info('Request type value: ' . ($request->input('type') ?? 'NULL'));
            Log::info('Request has enabled: ' . ($request->has('enabled') ? 'YES' : 'NO'));
            Log::info('Request enabled value: ' . ($request->input('enabled') ?? 'NULL'));
            Log::info('Request has image: ' . ($request->hasFile('image') ? 'YES (file)' : ($request->has('image') ? 'YES (string)' : 'NO')));

            DB::beginTransaction();

            // Get validated data
            $validatedData = $request->validated();
            Log::info('Validated Data: ' . json_encode($validatedData, JSON_UNESCAPED_UNICODE));

            // Filter to only include fillable fields
            $fillable = (new Department())->getFillable();
            $fillableFields = [];

            foreach ($validatedData as $key => $value) {
                if (in_array($key, $fillable)) {
                    // Handle file uploads
                    if ($key === 'image' && $request->hasFile('image')) {
                        $file = $request->file('image');
                        $path = $file->store('departments', 'public');
                        $fillableFields[$key] = $path;
                    } elseif ($key === 'image') {
                        // For Base64 strings or null, just pass the value directly
                        // The database will hold the Base64 string or null
                        $fillableFields[$key] = $value;
                    } else {
                        // Convert boolean strings to actual booleans
                        if ($key === 'enabled' && is_string($value)) {
                            $value = in_array(strtolower($value), ['1', 'true', 'yes'], true);
                        }
                        // Ensure null values are properly handled
                        if ($value === '' || $value === null) {
                            $value = null;
                        }
                        $fillableFields[$key] = $value;
                    }
                }
            }

            // Generate code if not provided
            if (empty($fillableFields['code'])) {
                if (!empty($fillableFields['name_en'])) {
                    $fillableFields['code'] = Str::slug($fillableFields['name_en']);
                } elseif (!empty($fillableFields['name'])) {
                    $fillableFields['code'] = Str::slug($fillableFields['name']);
                }

                // If code is still empty (e.g. Arabic name only), generate random code
                if (empty($fillableFields['code'])) {
                    $fillableFields['code'] = 'dept_' . Str::random(10);
                }
            }

            // Ensure code is unique
            if (!empty($fillableFields['code'])) {
                $originalCode = $fillableFields['code'];
                $counter = 1;
                while (Department::where('code', $fillableFields['code'])->exists()) {
                    $fillableFields['code'] = $originalCode . '_' . $counter;
                    $counter++;
                }
            }

            // Create the department
            $department = Department::create($fillableFields);

            DB::commit();

            // Reload relationships
            $department->load(['parent', 'storeType', 'subDepartments']);

            return response()->json([
                'success' => true,
                'message' => 'تم إنشاء القسم بنجاح',
                'data' => new DepartmentResource($department),
            ], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();
            Log::error('Validation error creating department: ' . $e->getMessage());
            Log::error('Validation errors: ' . json_encode($e->errors()));

            return response()->json([
                'success' => false,
                'message' => 'خطأ في التحقق من البيانات',
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error creating department: ' . $e->getMessage());
            Log::error('File: ' . $e->getFile() . ' Line: ' . $e->getLine());
            Log::error('Stack trace: ' . $e->getTraceAsString());
            Log::error('Request data: ' . json_encode($request->all()));

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء إنشاء القسم',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id): JsonResponse
    {
        $department = Department::with(['parent', 'storeType', 'subDepartments'])
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => new DepartmentResource($department),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateDepartmentRequest $request, string $id): JsonResponse
    {
        try {
            DB::beginTransaction();

            $department = Department::findOrFail($id);

            // Get validated data
            $validatedData = $request->validated();

            // Filter to only include fillable fields
            $fillable = (new Department())->getFillable();
            $fillableFields = [];

            foreach ($validatedData as $key => $value) {
                if (in_array($key, $fillable)) {
                    // Handle file uploads
                    if ($key === 'image' && $request->hasFile('image')) {
                        // Delete old image if exists and is not a URL (i.e. it's a file path)
                        if ($department->image && !filter_var($department->image, FILTER_VALIDATE_URL)) {
                            Storage::disk('public')->delete($department->image);
                        }

                        $file = $request->file('image');
                        $path = $file->store('departments', 'public');
                        $fillableFields[$key] = $path;
                    } elseif ($key === 'image') {
                        // For Base64 strings or null, just pass the value directly
                        if ($value === null && $department->image && !filter_var($department->image, FILTER_VALIDATE_URL)) {
                            // If explicit null, delete old image file if it exists
                            Storage::disk('public')->delete($department->image);
                        }
                        $fillableFields[$key] = $value;
                    } else {
                        // Convert boolean strings to actual booleans
                        if ($key === 'enabled' && is_string($value)) {
                            $value = in_array(strtolower($value), ['1', 'true', 'yes'], true);
                        }
                        // Ensure null values are properly handled
                        if ($value === '' || $value === null) {
                            $value = null;
                        }

                        // Prevent 'code' from being set to null as it is required in DB
                        if ($key === 'code' && $value === null) {
                            continue;
                        }

                        $fillableFields[$key] = $value;
                    }
                }
            }

            // Ensure code is unique (auto-rename if taken)
            if (isset($fillableFields['code']) && $fillableFields['code'] !== $department->code) {
                $originalCode = $fillableFields['code'];
                $counter = 1;
                // Check if code exists for OTHER departments
                while (Department::where('code', $fillableFields['code'])->where('id', '!=', $department->id)->exists()) {
                    $fillableFields['code'] = $originalCode . '_' . $counter;
                    $counter++;
                }
            }

            // Update the department
            $department->fill($fillableFields);
            $department->save();

            DB::commit();

            // Reload relationships
            $department->load(['parent', 'storeType', 'subDepartments']);

            return response()->json([
                'success' => true,
                'message' => 'تم تحديث القسم بنجاح',
                'data' => new DepartmentResource($department),
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();
            Log::error('Validation error updating department: ' . $e->getMessage());
            Log::error('Validation errors: ' . json_encode($e->errors()));

            return response()->json([
                'success' => false,
                'message' => 'خطأ في التحقق من البيانات',
                'errors' => $e->errors(),
            ], 422);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            DB::rollBack();
            Log::error('Department not found: ' . $id);

            return response()->json([
                'success' => false,
                'message' => 'القسم غير موجود',
            ], 404);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error updating department ID ' . $id . ': ' . $e->getMessage());
            Log::error('File: ' . $e->getFile() . ' Line: ' . $e->getLine());
            Log::error('Stack trace: ' . $e->getTraceAsString());
            Log::error('Request data: ' . json_encode($request->all()));

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تحديث القسم',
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
            $department = Department::findOrFail($id);
            // استخدام forceDelete() للحذف الفعلي من قاعدة البيانات
            $department->forceDelete();

            return response()->json([
                'success' => true,
                'message' => 'تم حذف القسم بنجاح',
            ]);
        } catch (\Exception $e) {
            Log::error('Error deleting department: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء حذف القسم',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get main departments only
     */
    public function main(): AnonymousResourceCollection
    {
        $departments = Department::with(['storeType', 'subDepartments'])
            ->whereNull('parent_id')
            ->where('enabled', true)
            ->orderBy('sort_order')
            ->get();

        return DepartmentResource::collection($departments);
    }

    /**
     * Get sub departments only
     */
    public function sub(): AnonymousResourceCollection
    {
        $departments = Department::with(['parent', 'storeType'])
            ->whereNotNull('parent_id')
            ->where('enabled', true)
            ->orderBy('sort_order')
            ->get();

        return DepartmentResource::collection($departments);
    }

    /**
     * Get departments by store type
     */
    public function byStoreType(string $storeTypeId): AnonymousResourceCollection
    {
        $departments = Department::with(['parent', 'storeType', 'subDepartments'])
            ->where('store_type_id', $storeTypeId)
            ->where('enabled', true)
            ->whereNull('parent_id')
            ->orderBy('sort_order')
            ->get();

        return DepartmentResource::collection($departments);
    }

    /**
     * Public listing of categories (no auth required)
     */
    public function publicIndex(Request $request)
    {
        Log::info('=== publicIndex START ===');
        Log::info('Request URL: ' . $request->fullUrl());
        Log::info('Request Method: ' . $request->method());
        Log::info('Request Headers: ' . json_encode($request->headers->all()));
        Log::info('Is API Route: ' . ($request->is('api/*') ? 'YES' : 'NO'));
        Log::info('Expects JSON: ' . ($request->expectsJson() ? 'YES' : 'NO'));

        try {
            Log::info('Building query...');
            $query = Department::with(['subDepartments' => function ($query) {
                $query->where('enabled', true)->orderBy('sort_order');
            }])
                ->withCount('products')
                ->where('enabled', true)
                ->whereNull('parent_id'); // Only main categories

            // Filter by store type if provided
            if ($request->has('store_type_id')) {
                Log::info('Filtering by store_type_id: ' . $request->store_type_id);
                $query->where('store_type_id', $request->store_type_id);
            }

            Log::info('Executing query...');
            $departments = $query->orderBy('sort_order')->get();
            Log::info('Found ' . $departments->count() . ' departments');

            Log::info('Mapping departments...');
            $mappedData = $departments->map(function ($dept) {
                try {
                    Log::info('Processing department ID: ' . $dept->id . ', Name: ' . $dept->name);

                    // Handle image URL - convert storage path to full URL
                    // Safe execution for ImageHelper
                    try {
                        $imageUrl = ImageHelper::getImageUrl($dept->image);
                    } catch (\Throwable $e) {
                        // لو حصل خطأ في معالجة الصورة، سجل الخطأ وكمل عادي من غير صورة
                        // عشان الموقع مايقعش
                        Log::error('ImageProcessing Error for Dept ID ' . $dept->id . ': ' . $e->getMessage());
                        $imageUrl = null;
                    }
                    Log::info('Department ' . $dept->id . ' image URL: ' . ($imageUrl ?? 'null'));

                    $slug = $dept->code ?? Str::slug($dept->name);
                    Log::info('Department ' . $dept->id . ' slug: ' . $slug);

                    $subCategories = $dept->subDepartments->filter(function ($sub) {
                        return $sub->enabled === true;
                    })->map(function ($sub) {
                        return [
                            'id' => $sub->id,
                            'name' => [
                                'ar' => $sub->name,
                                'en' => $sub->name_en,
                            ],
                            'slug' => $sub->code ?? Str::slug($sub->name),
                        ];
                    })->values();

                    Log::info('Department ' . $dept->id . ' has ' . $subCategories->count() . ' sub categories');

                    return [
                        'id' => $dept->id,
                        'name' => [
                            'ar' => $dept->name,
                            'en' => $dept->name_en,
                        ],
                        'slug' => $slug,
                        'image' => $imageUrl,
                        'description' => $dept->description,
                        'product_count' => $dept->products_count ?? 0,
                        'sub_categories' => $subCategories,
                    ];
                } catch (\Exception $e) {
                    Log::error('Error mapping department ' . ($dept->id ?? 'unknown') . ': ' . $e->getMessage());
                    Log::error('Stack trace: ' . $e->getTraceAsString());
                    throw $e;
                }
            });

            Log::info('Creating JSON response...');
            $responseData = [
                'success' => true,
                'data' => $mappedData,
            ];

            Log::info('Response data prepared, count: ' . $mappedData->count());
            Log::info('=== publicIndex SUCCESS ===');

            return response()->json($responseData, 200, [
                'Content-Type' => 'application/json',
                'X-Response-Source' => 'DepartmentController::publicIndex',
            ]);
        } catch (\Throwable $e) {
            Log::error('=== publicIndex ERROR ===');
            Log::error('Error Message: ' . $e->getMessage());
            Log::error('Error File: ' . $e->getFile());
            Log::error('Error Line: ' . $e->getLine());
            Log::error('Error Trace: ' . $e->getTraceAsString());
            Log::error('Request Data: ' . json_encode($request->all()));

            // Ensure we always return JSON, even on errors
            $errorResponse = [
                'success' => false,
                'message' => 'حدث خطأ في جلب الفئات',
                'error' => config('app.debug') ? [
                    'message' => $e->getMessage(),
                    'file' => $e->getFile(),
                    'line' => $e->getLine(),
                ] : null,
            ];

            Log::error('Returning error response: ' . json_encode($errorResponse));

            return response()->json($errorResponse, 500, [
                'Content-Type' => 'application/json',
                'X-Response-Source' => 'DepartmentController::publicIndex::Error',
            ]);
        }
    }
}
