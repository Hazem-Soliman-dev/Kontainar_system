<?php

namespace App\Http\Controllers\Api\System;

use App\Http\Controllers\Controller;
use App\Models\Specification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class SpecificationController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Specification::query();

        // Search
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name->ar', 'like', "%{$search}%")
                    ->orWhere('name->en', 'like', "%{$search}%");
            });
        }

        // Status Filter
        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status === 'active');
        }

        // Sorting
        $query->orderBy('position', 'asc')->orderBy('created_at', 'desc');

        // Pagination
        $perPage = $request->input('per_page', 10);
        $specifications = $query->paginate($perPage);

        return response()->json($specifications);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|array',
            'name.ar' => 'required|string|max:255',
            'name.en' => 'required|string|max:255',
            'values' => 'nullable|array',
            'status' => 'boolean',
            'position' => 'integer',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $specification = Specification::create([
            'name' => $request->name,
            'values' => $request->values,
            'status' => $request->status ?? true,
            'position' => $request->position ?? 0,
        ]);

        return response()->json([
            'message' => 'Specification created successfully',
            'data' => $specification
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $specification = Specification::find($id);

        if (!$specification) {
            return response()->json(['message' => 'Specification not found'], 404);
        }

        return response()->json($specification);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        $specification = Specification::find($id);

        if (!$specification) {
            return response()->json(['message' => 'Specification not found'], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|array',
            'name.ar' => 'required_with:name|string|max:255',
            'name.en' => 'required_with:name|string|max:255',
            'values' => 'nullable|array',
            'status' => 'boolean',
            'position' => 'integer',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $specification->update($request->only([
            'name',
            'values',
            'status',
            'position',
        ]));

        return response()->json([
            'message' => 'Specification updated successfully',
            'data' => $specification
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $specification = Specification::find($id);

        if (!$specification) {
            return response()->json(['message' => 'Specification not found'], 404);
        }

        $specification->delete();

        return response()->json(['message' => 'Specification deleted successfully']);
    }
}
