<?php

namespace App\Http\Controllers\Api\SubStore;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\SubStore;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    /**
     * Display a listing of orders for a specific sub-store.
     */
    public function index(Request $request, $storeId): JsonResponse
    {
        $subStore = SubStore::findOrFail($storeId);
        
        $query = Order::where('sub_store_id', $storeId)
            ->with(['customer']);

        // Search
        if ($request->has('search')) {
            $search = $request->get('search');
            $query->where(function ($q) use ($search) {
                $q->where('order_number', 'LIKE', "%{$search}%")
                    ->orWhereRaw("JSON_UNQUOTE(JSON_EXTRACT(customer, '$.name')) LIKE ?", ["%{$search}%"])
                    ->orWhereRaw("JSON_UNQUOTE(JSON_EXTRACT(customer, '$.email')) LIKE ?", ["%{$search}%"]);
            });
        }

        // Filter by status
        if ($request->has('status') && $request->get('status') !== 'all') {
            $query->where('status', $request->get('status'));
        }

        // Filter by payment status
        if ($request->has('payment_status') && $request->get('payment_status') !== 'all') {
            $query->where('payment_status', $request->get('payment_status'));
        }

        // Sort
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        // Pagination
        $perPage = $request->get('per_page', 15);
        $orders = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $orders,
        ]);
    }

    /**
     * Store a newly created order.
     */
    public function store(Request $request, $storeId): JsonResponse
    {
        $request->validate([
            'customer' => 'required|array',
            'customer.name' => 'required|string',
            'customer.email' => 'required|email',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|integer',
            'items.*.name' => 'required|string',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.price' => 'required|numeric|min:0',
            'shipping_address' => 'required|array',
            'payment_method' => 'required|string',
        ]);

        try {
            DB::beginTransaction();

            $subStore = SubStore::findOrFail($storeId);

            // Calculate totals
            $items = $request->input('items');
            $subtotal = collect($items)->sum(function ($item) {
                return $item['quantity'] * $item['price'];
            });
            $tax = $subtotal * 0.15; // 15% VAT
            $shippingCost = $request->input('shipping_cost', 0);
            $discount = $request->input('discount', 0);
            $totalAmount = $subtotal + $tax + $shippingCost - $discount;

            $order = Order::create([
                'order_number' => 'ORD-' . strtoupper(Str::random(8)),
                'sub_store_id' => $storeId,
                'customer_id' => $request->input('customer_id'),
                'customer' => $request->input('customer'),
                'items' => $items,
                'subtotal' => $subtotal,
                'tax' => $tax,
                'shipping_cost' => $shippingCost,
                'discount' => $discount,
                'total_amount' => $totalAmount,
                'status' => 'pending',
                'payment_status' => 'pending',
                'payment_method' => $request->input('payment_method'),
                'shipping_address' => $request->input('shipping_address'),
                'billing_address' => $request->input('billing_address', $request->input('shipping_address')),
                'notes' => $request->input('notes'),
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'تم إنشاء الطلب بنجاح',
                'data' => $order,
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error creating order: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء إنشاء الطلب',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Display the specified order.
     */
    public function show($storeId, $id): JsonResponse
    {
        $order = Order::where('sub_store_id', $storeId)
            ->with(['customer', 'subStore'])
            ->find($id);

        if (!$order) {
            return response()->json([
                'success' => false,
                'message' => 'الطلب غير موجود',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $order,
        ]);
    }

    /**
     * Update the specified order.
     */
    public function update(Request $request, $storeId, $id): JsonResponse
    {
        $order = Order::where('sub_store_id', $storeId)->find($id);

        if (!$order) {
            return response()->json([
                'success' => false,
                'message' => 'الطلب غير موجود',
            ], 404);
        }

        $request->validate([
            'status' => 'sometimes|string|in:pending,processing,shipped,delivered,completed,cancelled',
            'payment_status' => 'sometimes|string|in:pending,paid,failed,refunded',
            'tracking_number' => 'sometimes|string|nullable',
            'carrier' => 'sometimes|string|nullable',
            'notes' => 'sometimes|string|nullable',
        ]);

        try {
            $order->update($request->only([
                'status', 'payment_status', 'tracking_number', 'carrier', 'notes'
            ]));

            // Set timestamps based on status changes
            if ($request->has('status')) {
                if ($request->status === 'shipped' && !$order->shipped_at) {
                    $order->shipped_at = now();
                    $order->save();
                }
                if ($request->status === 'delivered' && !$order->delivered_at) {
                    $order->delivered_at = now();
                    $order->save();
                }
            }

            return response()->json([
                'success' => true,
                'message' => 'تم تحديث الطلب بنجاح',
                'data' => $order->fresh(),
            ]);
        } catch (\Exception $e) {
            Log::error('Error updating order: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تحديث الطلب',
            ], 500);
        }
    }

    /**
     * Remove the specified order.
     */
    public function destroy($storeId, $id): JsonResponse
    {
        $order = Order::where('sub_store_id', $storeId)->find($id);

        if (!$order) {
            return response()->json([
                'success' => false,
                'message' => 'الطلب غير موجود',
            ], 404);
        }

        try {
            $order->delete();

            return response()->json([
                'success' => true,
                'message' => 'تم حذف الطلب بنجاح',
            ]);
        } catch (\Exception $e) {
            Log::error('Error deleting order: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء حذف الطلب',
            ], 500);
        }
    }

    /**
     * Get order by tracking number.
     */
    public function tracking($storeId, $trackingNumber): JsonResponse
    {
        $order = Order::where('sub_store_id', $storeId)
            ->where('tracking_number', $trackingNumber)
            ->with(['subStore'])
            ->first();

        if (!$order) {
            return response()->json([
                'success' => false,
                'message' => 'الطلب غير موجود',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $order,
        ]);
    }
}
