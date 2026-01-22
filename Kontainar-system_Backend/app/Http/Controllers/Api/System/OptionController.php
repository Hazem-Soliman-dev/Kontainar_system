<?php

namespace App\Http\Controllers\Api\System;

use App\Http\Controllers\Controller;
use App\Models\Option;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class OptionController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Option::query();

        // Search
        if ($request->has('search')) {
            $search = $request->get('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', "%{$search}%")
                    ->orWhere('code', 'LIKE', "%{$search}%");
            });
        }

        // Filter by status
        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        // Sort
        $query->orderBy('position', 'asc');

        $options = $query->paginate($request->get('per_page', 50));

        return response()->json([
            'success' => true,
            'data' => $options,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'name' => 'required|array',
            'code' => 'required|string|unique:options,code',
            'type' => 'required|string',
            'values' => 'nullable|array',
        ]);

        $option = Option::create($request->all());

        return response()->json([
            'success' => true,
            'message' => 'تم إنشاء الخيار بنجاح',
            'data' => $option,
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show($id): JsonResponse
    {
        $option = Option::findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $option,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id): JsonResponse
    {
        $option = Option::findOrFail($id);

        $request->validate([
            'name' => 'sometimes|array',
            'code' => ['sometimes', 'string', Rule::unique('options')->ignore($option->id)],
            'values' => 'nullable|array',
        ]);

        $option->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'تم تحديث الخيار بنجاح',
            'data' => $option,
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id): JsonResponse
    {
        $option = Option::findOrFail($id);
        $option->delete();

        return response()->json([
            'success' => true,
            'message' => 'تم حذف الخيار بنجاح',
        ]);
    }
}
