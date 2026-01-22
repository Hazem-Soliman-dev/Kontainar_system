<?php

namespace App\Http\Controllers\Api\Customer;

use App\Http\Controllers\Controller;
use App\Models\CustomerAddress;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AddressController extends Controller
{
    /**
     * Get user's addresses.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $addresses = CustomerAddress::getUserAddresses($user->id);

        return response()->json([
            'addresses' => $addresses,
        ]);
    }

    /**
     * Create new address.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'label' => 'string|in:home,work,other',
            'name' => 'required|string|max:255',
            'phone' => 'required|string|max:20',
            'address' => 'required|string',
            'city' => 'required|string|max:100',
            'postal_code' => 'nullable|string|max:20',
            'is_default' => 'boolean',
        ]);

        $user = $request->user();

        // If this is first address or marked as default, set as default
        $isFirst = CustomerAddress::where('user_id', $user->id)->count() === 0;
        $setAsDefault = $isFirst || ($validated['is_default'] ?? false);

        if ($setAsDefault) {
            // Unset other defaults
            CustomerAddress::where('user_id', $user->id)
                ->update(['is_default' => false]);
        }

        $address = CustomerAddress::create([
            'user_id' => $user->id,
            'label' => $validated['label'] ?? 'home',
            'name' => $validated['name'],
            'phone' => $validated['phone'],
            'address' => $validated['address'],
            'city' => $validated['city'],
            'postal_code' => $validated['postal_code'] ?? null,
            'is_default' => $setAsDefault,
        ]);

        return response()->json([
            'message' => 'تم إضافة العنوان بنجاح',
            'address' => $address,
        ], 201);
    }

    /**
     * Update address.
     */
    public function update(Request $request, $id): JsonResponse
    {
        $user = $request->user();
        
        $address = CustomerAddress::where('user_id', $user->id)
            ->where('id', $id)
            ->first();

        if (!$address) {
            return response()->json(['message' => 'العنوان غير موجود'], 404);
        }

        $validated = $request->validate([
            'label' => 'string|in:home,work,other',
            'name' => 'string|max:255',
            'phone' => 'string|max:20',
            'address' => 'string',
            'city' => 'string|max:100',
            'postal_code' => 'nullable|string|max:20',
        ]);

        $address->update($validated);

        return response()->json([
            'message' => 'تم تحديث العنوان بنجاح',
            'address' => $address,
        ]);
    }

    /**
     * Delete address.
     */
    public function destroy(Request $request, $id): JsonResponse
    {
        $user = $request->user();
        
        $address = CustomerAddress::where('user_id', $user->id)
            ->where('id', $id)
            ->first();

        if (!$address) {
            return response()->json(['message' => 'العنوان غير موجود'], 404);
        }

        $wasDefault = $address->is_default;
        $address->delete();

        // If deleted address was default, set another as default
        if ($wasDefault) {
            $newDefault = CustomerAddress::where('user_id', $user->id)->first();
            if ($newDefault) {
                $newDefault->update(['is_default' => true]);
            }
        }

        return response()->json([
            'message' => 'تم حذف العنوان بنجاح',
        ]);
    }

    /**
     * Set address as default.
     */
    public function setDefault(Request $request, $id): JsonResponse
    {
        $user = $request->user();
        
        $address = CustomerAddress::where('user_id', $user->id)
            ->where('id', $id)
            ->first();

        if (!$address) {
            return response()->json(['message' => 'العنوان غير موجود'], 404);
        }

        $address->setAsDefault();

        return response()->json([
            'message' => 'تم تعيين العنوان كافتراضي',
            'address' => $address,
        ]);
    }
}
