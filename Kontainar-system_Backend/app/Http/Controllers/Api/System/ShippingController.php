<?php

namespace App\Http\Controllers\Api\System;

use App\Http\Controllers\Controller;
use App\Models\ShippingCompany;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ShippingController extends Controller
{
    public function index(): JsonResponse
    {
        $companies = ShippingCompany::all();
        return response()->json([
            'success' => true,
            'data' => $companies,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'price' => 'required|numeric|min:0',
            'delivery_time' => 'nullable|string',
            'logo' => 'nullable|string',
            'status' => 'boolean',
            'is_default' => 'boolean',
        ]);

        if ($data['is_default'] ?? false) {
            ShippingCompany::where('is_default', true)->update(['is_default' => false]);
        }

        $company = ShippingCompany::create($data);

        return response()->json([
            'success' => true,
            'message' => 'تم إضافة شركة الشحن بنجاح',
            'data' => $company,
        ]);
    }

    public function update(Request $request, $id): JsonResponse
    {
        $company = ShippingCompany::findOrFail($id);

        $data = $request->validate([
            'name' => 'string|max:255',
            'price' => 'numeric|min:0',
            'delivery_time' => 'nullable|string',
            'logo' => 'nullable|string',
            'status' => 'boolean',
            'is_default' => 'boolean',
        ]);

        if ($data['is_default'] ?? false) {
            ShippingCompany::where('id', '!=', $id)->update(['is_default' => false]);
        }

        $company->update($data);

        return response()->json([
            'success' => true,
            'message' => 'تم تحديث بيانات الشركة بنجاح',
            'data' => $company,
        ]);
    }

    public function destroy($id): JsonResponse
    {
        $company = ShippingCompany::findOrFail($id);
        $company->delete();

        return response()->json([
            'success' => true,
            'message' => 'تم حذف شركة الشحن بنجاح',
        ]);
    }
}
