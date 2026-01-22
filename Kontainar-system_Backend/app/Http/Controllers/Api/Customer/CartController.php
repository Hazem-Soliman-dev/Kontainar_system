<?php

namespace App\Http\Controllers\Api\Customer;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class CartController extends Controller
{
    /**
     * Get cart contents.
     */
    public function index(Request $request): JsonResponse
    {
        $userId = $request->user()?->id;
        $sessionId = $request->header('X-Session-Id') ?? $request->cookie('cart_session_id');

        $cart = Cart::getCart($userId, $sessionId);

        if (!$cart) {
            return response()->json([
                'items' => [],
                'subtotal' => 0,
                'item_count' => 0,
            ]);
        }

        return response()->json([
            'items' => $cart->items,
            'subtotal' => $cart->subtotal,
            'item_count' => $cart->item_count,
        ]);
    }

    /**
     * Add item to cart.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
            'quantity' => 'integer|min:1',
        ]);

        $userId = $request->user()?->id;
        $sessionId = $request->header('X-Session-Id') ?? $request->cookie('cart_session_id');

        // If no session ID provided for guest, generate one
        if (!$userId && !$sessionId) {
            $sessionId = bin2hex(random_bytes(16));
        }

        $cart = Cart::getOrCreateCart($userId, $sessionId);

        // Get product details
        $product = Product::find($validated['product_id']);

        if (!$product) {
            return response()->json(['message' => 'المنتج غير موجود'], 404);
        }

        $item = [
            'product_id' => $product->id,
            'name' => $product->name,
            'price' => $product->store_cost_price ?? $product->price, // Use store_cost_price if available
            'image' => $product->main_image,
            'quantity' => $validated['quantity'] ?? 1,
        ];

        $cart->addItem($item);

        return response()->json([
            'message' => 'تمت الإضافة للسلة',
            'cart' => [
                'items' => $cart->items,
                'subtotal' => $cart->subtotal,
                'item_count' => $cart->item_count,
            ],
            'session_id' => $sessionId,
        ])->cookie('cart_session_id', $sessionId, 60 * 24 * 30); // 30 days
    }

    /**
     * Update item quantity.
     */
    public function update(Request $request, $productId): JsonResponse
    {
        $validated = $request->validate([
            'quantity' => 'required|integer|min:0',
        ]);

        $userId = $request->user()?->id;
        $sessionId = $request->header('X-Session-Id') ?? $request->cookie('cart_session_id');

        $cart = Cart::getCart($userId, $sessionId);

        if (!$cart) {
            return response()->json(['message' => 'السلة غير موجودة'], 404);
        }

        $cart->updateItemQuantity($productId, $validated['quantity']);

        return response()->json([
            'message' => 'تم تحديث الكمية',
            'cart' => [
                'items' => $cart->items,
                'subtotal' => $cart->subtotal,
                'item_count' => $cart->item_count,
            ],
        ]);
    }

    /**
     * Remove item from cart.
     */
    public function destroy(Request $request, $productId): JsonResponse
    {
        $userId = $request->user()?->id;
        $sessionId = $request->header('X-Session-Id') ?? $request->cookie('cart_session_id');

        $cart = Cart::getCart($userId, $sessionId);

        if (!$cart) {
            return response()->json(['message' => 'السلة غير موجودة'], 404);
        }

        $cart->removeItem($productId);

        return response()->json([
            'message' => 'تمت إزالة المنتج من السلة',
            'cart' => [
                'items' => $cart->items,
                'subtotal' => $cart->subtotal,
                'item_count' => $cart->item_count,
            ],
        ]);
    }

    /**
     * Clear cart.
     */
    public function clear(Request $request): JsonResponse
    {
        $userId = $request->user()?->id;
        $sessionId = $request->header('X-Session-Id') ?? $request->cookie('cart_session_id');

        $cart = Cart::getCart($userId, $sessionId);

        if ($cart) {
            $cart->clearItems();
        }

        return response()->json([
            'message' => 'تم تفريغ السلة',
            'cart' => [
                'items' => [],
                'subtotal' => 0,
                'item_count' => 0,
            ],
        ]);
    }

    /**
     * Merge guest cart into user cart (called after login).
     */
    public function merge(Request $request): JsonResponse
    {
        $userId = $request->user()->id;
        $sessionId = $request->header('X-Session-Id') ?? $request->cookie('cart_session_id');

        if (!$sessionId) {
            return response()->json([
                'message' => 'لا توجد سلة ضيف للدمج',
            ]);
        }

        $cart = Cart::mergeGuestCart($userId, $sessionId);

        return response()->json([
            'message' => 'تم دمج السلة بنجاح',
            'cart' => [
                'items' => $cart->items,
                'subtotal' => $cart->subtotal,
                'item_count' => $cart->item_count,
            ],
        ]);
    }

    /**
     * Validate coupon code.
     */
    public function validateCoupon(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'code' => 'required|string',
        ]);

        $userId = $request->user()->id;
        $sessionId = $request->header('X-Session-Id') ?? $request->cookie('cart_session_id');
        $cart = Cart::getCart($userId, $sessionId);

        if (!$cart) {
            return response()->json(['message' => 'السلة فارغة'], 400);
        }

        $coupon = \App\Models\Coupon::where('code', $validated['code'])->first();

        if (!$coupon || !$coupon->isValid($cart->subtotal)) {
            return response()->json(['message' => 'كوبون زى الزفت يا معلم (غير صالح أو منتهي)'], 400);
        }

        return response()->json([
            'valid' => true,
            'code' => $coupon->code,
            'discount_amount' => $coupon->calculateDiscount($cart->subtotal),
            'type' => $coupon->type,
            'message' => 'كوبون شغال مية مية!'
        ]);
    }
}
