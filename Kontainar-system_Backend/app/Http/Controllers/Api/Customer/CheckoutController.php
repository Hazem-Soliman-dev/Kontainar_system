<?php

namespace App\Http\Controllers\Api\Customer;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CheckoutController extends Controller
{
    /**
     * Process checkout and create order.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'shipping_address' => 'required|array',
            'shipping_address.name' => 'required|string|max:255',
            'shipping_address.phone' => 'required|string|max:20',
            'shipping_address.address' => 'required|string',
            'shipping_address.city' => 'required|string',
            'shipping_address.postal_code' => 'nullable|string',
            'billing_address' => 'nullable|array',
            'payment_method' => 'required|string',
            'shipping_method' => 'required|string|in:standard,express',
            'notes' => 'nullable|string|max:500',
            'coupon_code' => 'nullable|string',
        ]);

        $user = $request->user();
        $sessionId = $request->header('X-Session-Id') ?? $request->cookie('cart_session_id');

        // Get cart
        $cart = Cart::getCart($user->id, $sessionId);

        if (!$cart || empty($cart->items)) {
            return response()->json(['message' => 'السلة فارغة'], 400);
        }

        // Calculate totals
        $subtotal = $cart->subtotal;
        $tax = $subtotal * 0.15; // 15% VAT
        $shippingCost = $validated['shipping_method'] === 'express' ? 30 : 15;
        $discount = 0;
        $appliedCoupon = null;

        // 1. Coupon Logic
        if (!empty($validated['coupon_code'])) {
            $coupon = \App\Models\Coupon::where('code', $validated['coupon_code'])->first();

            if (!$coupon || !$coupon->isValid($subtotal)) {
                return response()->json(['message' => 'الكوبون غير صالح أو انتهت صلاحيته'], 400);
            }

            $discount = $coupon->calculateDiscount($subtotal);
            $appliedCoupon = $coupon;
        }

        $total = max(0, $subtotal + $tax + $shippingCost - $discount);

        try {
            DB::beginTransaction();

            // 2. Payment Processing
            $paymentService = new \App\Services\Payment\PaymentService();
            $paymentResult = $paymentService->processPayment($validated['payment_method'], $total);

            if (!$paymentResult['success']) {
                throw new \Exception($paymentResult['message'] ?? 'فشلت عملية الدفع');
            }

            // Generate order number
            $orderNumber = 'ORD-' . strtoupper(Str::random(8));

            // Create order
            $order = Order::create([
                'order_number' => $orderNumber,
                'customer_id' => $user->id,
                'customer' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'phone' => $user->phone,
                ],
                'items' => $cart->items,
                'subtotal' => $subtotal,
                'tax' => $tax,
                'shipping_cost' => $shippingCost,
                'discount' => $discount,
                'total_amount' => $total,
                'status' => 'pending',
                'payment_status' => $paymentResult['status'],
                'payment_method' => $validated['payment_method'],
                'transaction_id' => $paymentResult['transaction_id'] ?? null,
                'coupon_id' => $appliedCoupon ? $appliedCoupon->id : null,
                'shipping_address' => $validated['shipping_address'],
                'billing_address' => $validated['billing_address'] ?? $validated['shipping_address'],
                'notes' => $validated['notes'] ?? null,
            ]);

            // Increment coupon usage
            if ($appliedCoupon) {
                $appliedCoupon->increment('used_count');
            }

            // Clear cart after successful order
            $cart->clearItems();

            DB::commit();

            return response()->json([
                'message' => 'تم إنشاء الطلب بنجاح',
                'order' => [
                    'id' => $order->id,
                    'order_number' => $order->order_number,
                    'total' => $order->total_amount,
                    'status' => $order->status,
                    'created_at' => $order->created_at,
                ],
                'redirect_url' => $paymentResult['redirect_url'] ?? null,
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();

            return response()->json([
                'message' => 'حدث خطأ أثناء إنشاء الطلب',
                'error' => config('app.debug') ? $e->getMessage() : $e->getMessage(),
            ], 500);
        }
    }
}
