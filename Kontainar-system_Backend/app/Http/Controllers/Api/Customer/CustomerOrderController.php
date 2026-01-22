<?php

namespace App\Http\Controllers\Api\Customer;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;

class CustomerOrderController extends Controller
{
    /**
     * Get customer's order history.
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $user = $request->user();

            // Check if user is authenticated
            if (!$user) {
                return response()->json([
                    'message' => 'غير مصرح لك بالوصول',
                ], 401);
            }

            $query = Order::where('customer_id', $user->id)
                ->orderBy('created_at', 'desc');

            // Filter by status
            if ($request->has('status') && $request->status !== 'all') {
                $query->where('status', $request->status);
            }

            // Pagination
            $perPage = min($request->get('per_page', 10), 50);
            $orders = $query->paginate($perPage);

            // Transform orders to ensure proper JSON serialization
            $ordersData = $orders->getCollection()->map(function ($order) {
                return [
                    'id' => $order->id,
                    'order_number' => $order->order_number,
                    'customer_id' => $order->customer_id,
                    'customer' => $order->customer,
                    'items' => $order->items,
                    'subtotal' => $order->subtotal,
                    'tax' => $order->tax,
                    'shipping_cost' => $order->shipping_cost,
                    'discount' => $order->discount,
                    'total_amount' => $order->total_amount,
                    'status' => $order->status,
                    'payment_status' => $order->payment_status,
                    'payment_method' => $order->payment_method,
                    'shipping_address' => $order->shipping_address,
                    'billing_address' => $order->billing_address,
                    'tracking_number' => $order->tracking_number,
                    'carrier' => $order->carrier,
                    'shipped_at' => $order->shipped_at ? $order->shipped_at->toDateTimeString() : null,
                    'delivered_at' => $order->delivered_at ? $order->delivered_at->toDateTimeString() : null,
                    'notes' => $order->notes,
                    'created_at' => $order->created_at ? $order->created_at->toDateTimeString() : null,
                    'updated_at' => $order->updated_at ? $order->updated_at->toDateTimeString() : null,
                ];
            });

            return response()->json([
                'orders' => $ordersData,
                'pagination' => [
                    'current_page' => $orders->currentPage(),
                    'last_page' => $orders->lastPage(),
                    'per_page' => $orders->perPage(),
                    'total' => $orders->total(),
                ],
            ]);
        } catch (\Exception $e) {
            Log::error('Error fetching customer orders: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString(),
                'user_id' => $request->user()?->id,
            ]);

            return response()->json([
                'message' => 'حدث خطأ أثناء جلب الطلبات',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get order details.
     */
    public function show(Request $request, $id): JsonResponse
    {
        try {
            $user = $request->user();

            // Check if user is authenticated
            if (!$user) {
                return response()->json([
                    'message' => 'غير مصرح لك بالوصول',
                ], 401);
            }

            $order = Order::where('customer_id', $user->id)
                ->where('id', $id)
                ->first();

            if (!$order) {
                return response()->json(['message' => 'الطلب غير موجود'], 404);
            }

            // Transform order to ensure proper JSON serialization
            $orderData = [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'customer_id' => $order->customer_id,
                'customer' => $order->customer,
                'items' => $order->items,
                'subtotal' => $order->subtotal,
                'tax' => $order->tax,
                'shipping_cost' => $order->shipping_cost,
                'discount' => $order->discount,
                'total_amount' => $order->total_amount,
                'status' => $order->status,
                'payment_status' => $order->payment_status,
                'payment_method' => $order->payment_method,
                'shipping_address' => $order->shipping_address,
                'billing_address' => $order->billing_address,
                'tracking_number' => $order->tracking_number,
                'carrier' => $order->carrier,
                'shipped_at' => $order->shipped_at ? $order->shipped_at->toDateTimeString() : null,
                'delivered_at' => $order->delivered_at ? $order->delivered_at->toDateTimeString() : null,
                'notes' => $order->notes,
                'created_at' => $order->created_at ? $order->created_at->toDateTimeString() : null,
                'updated_at' => $order->updated_at ? $order->updated_at->toDateTimeString() : null,
            ];

            return response()->json([
                'order' => $orderData,
            ]);
        } catch (\Exception $e) {
            Log::error('Error fetching customer order details: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString(),
                'user_id' => $request->user()?->id,
                'order_id' => $id,
            ]);

            return response()->json([
                'message' => 'حدث خطأ أثناء جلب تفاصيل الطلب',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Cancel order (only if pending).
     */
    public function cancel(Request $request, $id): JsonResponse
    {
        try {
            $user = $request->user();

            // Check if user is authenticated
            if (!$user) {
                return response()->json([
                    'message' => 'غير مصرح لك بالوصول',
                ], 401);
            }

            $order = Order::where('customer_id', $user->id)
                ->where('id', $id)
                ->first();

            if (!$order) {
                return response()->json(['message' => 'الطلب غير موجود'], 404);
            }

            if (!in_array($order->status, ['pending', 'processing'])) {
                return response()->json([
                    'message' => 'لا يمكن إلغاء هذا الطلب',
                ], 400);
            }

            $order->update(['status' => 'cancelled']);

            return response()->json([
                'message' => 'تم إلغاء الطلب بنجاح',
                'order' => [
                    'id' => $order->id,
                    'order_number' => $order->order_number,
                    'status' => $order->status,
                ],
            ]);
        } catch (\Exception $e) {
            Log::error('Error cancelling customer order: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString(),
                'user_id' => $request->user()?->id,
                'order_id' => $id,
            ]);

            return response()->json([
                'message' => 'حدث خطأ أثناء إلغاء الطلب',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Track order by order number (public).
     */
    public function track(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'order_number' => 'required|string',
                'email' => 'required|email',
            ]);

            $order = Order::where('order_number', $validated['order_number'])
                ->whereJsonContains('customer->email', $validated['email'])
                ->first();

            if (!$order) {
                return response()->json(['message' => 'الطلب غير موجود'], 404);
            }

            return response()->json([
                'order' => [
                    'order_number' => $order->order_number,
                    'status' => $order->status,
                    'created_at' => $order->created_at ? $order->created_at->toDateTimeString() : null,
                    'shipped_at' => $order->shipped_at ? $order->shipped_at->toDateTimeString() : null,
                    'delivered_at' => $order->delivered_at ? $order->delivered_at->toDateTimeString() : null,
                    'tracking_number' => $order->tracking_number,
                    'carrier' => $order->carrier,
                ],
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'message' => 'بيانات غير صحيحة',
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            Log::error('Error tracking order: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString(),
                'order_number' => $request->input('order_number'),
            ]);

            return response()->json([
                'message' => 'حدث خطأ أثناء تتبع الطلب',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }
}
