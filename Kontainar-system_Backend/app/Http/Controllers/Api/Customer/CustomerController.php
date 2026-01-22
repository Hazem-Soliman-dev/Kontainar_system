<?php

namespace App\Http\Controllers\Api\Customer;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rules\Password;

class CustomerController extends Controller
{
    /**
     * Get customer profile.
     */
    public function show(Request $request): JsonResponse
    {
        $user = $request->user();

        // Get full URL for avatar
        $avatarUrl = $user->avatar
            ? asset('storage/' . $user->avatar)
            : null;

        return response()->json([
            'profile' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'avatar' => $avatarUrl,
                'notification_preferences' => $user->notification_preferences ?? [
                    'email_orders' => true,
                    'email_promotions' => true,
                    'sms_orders' => false,
                ],
                'created_at' => $user->created_at,
            ],
        ]);
    }

    /**
     * Update customer profile.
     */
    public function update(Request $request): JsonResponse
    {
        // Check if user is authenticated
        if (!$request->user()) {
            return response()->json([
                'message' => 'غير مصرح لك بالوصول. يرجى تسجيل الدخول.',
            ], 401);
        }

        $user = $request->user();

        try {
            $validated = $request->validate([
                'name' => 'nullable|string|max:255',
                'phone' => 'nullable|string|max:20',
                'avatar' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:5120', // 5MB max
                'notification_preferences' => 'nullable|array',
                'notification_preferences.email_orders' => 'nullable|in:0,1,true,false',
                'notification_preferences.email_promotions' => 'nullable|in:0,1,true,false',
                'notification_preferences.sms_orders' => 'nullable|in:0,1,true,false',
            ]);

            // Convert string boolean values to actual booleans
            if (isset($validated['notification_preferences'])) {
                foreach ($validated['notification_preferences'] as $key => $value) {
                    if ($value === '1' || $value === 'true' || $value === true) {
                        $validated['notification_preferences'][$key] = true;
                    } elseif ($value === '0' || $value === 'false' || $value === false) {
                        $validated['notification_preferences'][$key] = false;
                    }
                }
            }
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'message' => 'بيانات غير صحيحة',
                'errors' => $e->errors(),
            ], 422);
        }

        // Handle avatar upload
        if ($request->hasFile('avatar')) {
            try {
                // Delete old avatar if exists
                if ($user->avatar) {
                    // Try multiple paths
                    $oldPaths = [
                        storage_path('app/public/' . $user->avatar),
                        public_path('storage/' . $user->avatar),
                        $user->avatar, // In case it's already a full path
                    ];

                    foreach ($oldPaths as $oldPath) {
                        if (file_exists($oldPath)) {
                            @unlink($oldPath);
                            break;
                        }
                    }
                }

                // Store new avatar
                $avatarPath = $request->file('avatar')->store('avatars', 'public');

                // Verify file was stored
                $fullPath = storage_path('app/public/' . $avatarPath);
                if (!file_exists($fullPath)) {
                    return response()->json([
                        'message' => 'فشل حفظ الصورة في الخادم',
                    ], 500);
                }

                $validated['avatar'] = $avatarPath;
            } catch (\Exception $e) {
                return response()->json([
                    'message' => 'فشل رفع الصورة: ' . $e->getMessage(),
                ], 500);
            }
        }

        $user->update($validated);

        // Refresh user model to get updated avatar
        $user->refresh();

        // Get full URL for avatar - try multiple methods
        $avatarUrl = null;
        if ($user->avatar) {
            // Try Storage::url first
            try {
                $avatarUrl = Storage::url($user->avatar);
            } catch (\Exception $e) {
                // Fallback to asset
                $avatarUrl = asset('storage/' . $user->avatar);
            }

            // Ensure full URL
            if ($avatarUrl && !filter_var($avatarUrl, FILTER_VALIDATE_URL)) {
                $avatarUrl = url($avatarUrl);
            }
        }

        return response()->json([
            'message' => 'تم تحديث الملف الشخصي بنجاح',
            'profile' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'avatar' => $avatarUrl,
                'notification_preferences' => $user->notification_preferences,
            ],
        ]);
    }

    /**
     * Update password.
     */
    public function updatePassword(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'current_password' => 'required|string',
            'password' => ['required', 'confirmed', Password::min(8)],
        ]);

        // Verify current password
        if (!Hash::check($validated['current_password'], $user->password)) {
            return response()->json([
                'message' => 'كلمة المرور الحالية غير صحيحة',
            ], 400);
        }

        $user->update([
            'password' => Hash::make($validated['password']),
        ]);

        return response()->json([
            'message' => 'تم تغيير كلمة المرور بنجاح',
        ]);
    }

    /**
     * Get dashboard summary.
     */
    public function dashboard(Request $request): JsonResponse
    {
        $user = $request->user();

        // Get counts
        $ordersCount = $user->orders()->count();
        $pendingOrdersCount = $user->orders()->where('status', 'pending')->count();
        $wishlistCount = $user->wishlistItems()->count();
        $addressesCount = $user->addresses()->count();

        // Get recent orders
        $recentOrders = $user->orders()
            ->orderBy('created_at', 'desc')
            ->take(5)
            ->get(['id', 'order_number', 'total_amount', 'status', 'created_at']);

        return response()->json([
            'stats' => [
                'orders' => $ordersCount,
                'pending_orders' => $pendingOrdersCount,
                'wishlist' => $wishlistCount,
                'addresses' => $addressesCount,
            ],
            'recent_orders' => $recentOrders,
        ]);
    }
}
