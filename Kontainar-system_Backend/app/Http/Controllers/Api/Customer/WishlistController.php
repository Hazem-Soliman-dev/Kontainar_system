<?php

namespace App\Http\Controllers\Api\Customer;

use App\Http\Controllers\Controller;
use App\Models\Wishlist;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class WishlistController extends Controller
{
    /**
     * Get user's wishlist.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $wishlist = Wishlist::getUserWishlist($user->id);

        return response()->json([
            'wishlist' => $wishlist->map(function ($item) {
                return [
                    'id' => $item->id,
                    'product_id' => $item->product_id,
                    'product' => $item->product ? [
                        'id' => $item->product->id,
                        'name' => $item->product->name,
                        'price' => $item->product->price,
                        'store_cost_price' => $item->product->store_cost_price,
                        'branch_price' => $item->product->branch_price,
                        'image' => $item->product->main_image,
                        'stock' => $item->product->stock,
                    ] : null,
                    'added_at' => $item->created_at,
                ];
            }),
            'count' => $wishlist->count(),
        ]);
    }

    /**
     * Add product to wishlist.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
        ]);

        $user = $request->user();

        // Check if already in wishlist
        if (Wishlist::isInWishlist($user->id, $validated['product_id'])) {
            return response()->json([
                'message' => 'المنتج موجود بالفعل في المفضلة',
            ], 400);
        }

        Wishlist::create([
            'user_id' => $user->id,
            'product_id' => $validated['product_id'],
        ]);

        return response()->json([
            'message' => 'تمت الإضافة للمفضلة',
        ], 201);
    }

    /**
     * Toggle product in wishlist.
     */
    public function toggle(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
        ]);

        $user = $request->user();
        $result = Wishlist::toggle($user->id, $validated['product_id']);

        return response()->json($result);
    }

    /**
     * Remove product from wishlist.
     */
    public function destroy(Request $request, $productId): JsonResponse
    {
        $user = $request->user();

        $deleted = Wishlist::where('user_id', $user->id)
            ->where('product_id', $productId)
            ->delete();

        if (!$deleted) {
            return response()->json(['message' => 'المنتج غير موجود في المفضلة'], 404);
        }

        return response()->json([
            'message' => 'تمت الإزالة من المفضلة',
        ]);
    }

    /**
     * Clear all wishlist items.
     */
    public function clear(Request $request): JsonResponse
    {
        $user = $request->user();

        Wishlist::where('user_id', $user->id)->delete();

        return response()->json([
            'message' => 'تم تفريغ المفضلة',
        ]);
    }

    /**
     * Check if products are in wishlist.
     */
    public function check(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'product_ids' => 'required|array',
            'product_ids.*' => 'integer',
        ]);

        $user = $request->user();

        $inWishlist = Wishlist::where('user_id', $user->id)
            ->whereIn('product_id', $validated['product_ids'])
            ->pluck('product_id')
            ->toArray();

        return response()->json([
            'in_wishlist' => $inWishlist,
        ]);
    }
}
