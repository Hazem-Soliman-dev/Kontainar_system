<?php

namespace App\Http\Controllers\Api\MainStore;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\SubStore;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * Main Store Order Controller
 * 
 * Handles order management for the main store platform.
 * Main store can view and manage orders across all sub-stores.
 */
class OrderController extends Controller
{
    /**
     * Display a listing of all orders (main store view).
     */
    public function index(Request $request): JsonResponse
    {
        $query = Order::with(['subStore', 'customer']);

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

        // Filter by sub-store
        if ($request->has('sub_store_id')) {
            $query->where('sub_store_id', $request->get('sub_store_id'));
        }

        // Filter by date range
        if ($request->has('from_date')) {
            $query->whereDate('created_at', '>=', $request->from_date);
        }
        if ($request->has('to_date')) {
            $query->whereDate('created_at', '<=', $request->to_date);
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
     * Display the specified order.
     */
    public function show($id): JsonResponse
    {
        $order = Order::with(['subStore', 'customer'])->find($id);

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
     * Get orders by sub-store.
     */
    public function byStore($storeId): JsonResponse
    {
        $subStore = SubStore::findOrFail($storeId);

        $orders = Order::where('sub_store_id', $storeId)
            ->with(['customer'])
            ->orderByDesc('created_at')
            ->paginate(15);

        return response()->json([
            'success' => true,
            'data' => $orders,
        ]);
    }

    /**
     * Get order by tracking number.
     */
    public function tracking($trackingNumber): JsonResponse
    {
        $order = Order::where('tracking_number', $trackingNumber)
            ->with(['subStore', 'customer'])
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

    /**
     * Update order status.
     */
    public function updateStatus(Request $request, $id): JsonResponse
    {
        $request->validate([
            'status' => 'required|string|in:pending,processing,shipped,delivered,completed,cancelled',
        ]);

        $order = Order::find($id);

        if (!$order) {
            return response()->json([
                'success' => false,
                'message' => 'الطلب غير موجود',
            ], 404);
        }

        try {
            $order->status = $request->status;

            // Set timestamps based on status
            if ($request->status === 'shipped' && !$order->shipped_at) {
                $order->shipped_at = now();
            }
            if ($request->status === 'delivered' && !$order->delivered_at) {
                $order->delivered_at = now();
            }

            $order->save();

            // Broadcast status update
            try {
                \App\Events\OrderStatusUpdated::dispatch($order);
            } catch (\Exception $e) {
                Log::error('Broadcasting Error: ' . $e->getMessage());
                // Continue execution even if broadcasting fails
            }

            return response()->json([
                'success' => true,
                'message' => 'تم تحديث حالة الطلب بنجاح',
                'data' => $order->load(['subStore', 'customer']),
            ]);
        } catch (\Exception $e) {
            Log::error('Error updating order status: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تحديث حالة الطلب',
            ], 500);
        }
    }

    /**
     * Get order statistics for main store.
     */
    public function statistics(): JsonResponse
    {
        try {
            $total = Order::count();
            $pending = Order::where('status', 'pending')->count();
            $processing = Order::where('status', 'processing')->count();
            $shipped = Order::where('status', 'shipped')->count();
            $delivered = Order::where('status', 'delivered')->count();
            $cancelled = Order::where('status', 'cancelled')->count();

            // Revenue
            $totalRevenue = Order::where('payment_status', 'paid')->sum('total_amount') ?? 0;
            $todayRevenue = Order::where('payment_status', 'paid')
                ->whereDate('created_at', today())
                ->sum('total_amount') ?? 0;

            return response()->json([
                'success' => true,
                'data' => [
                    'total' => $total,
                    'pending' => $pending,
                    'processing' => $processing,
                    'shipped' => $shipped,
                    'delivered' => $delivered,
                    'cancelled' => $cancelled,
                    'totalRevenue' => round($totalRevenue, 2),
                    'todayRevenue' => round($todayRevenue, 2),
                ],
            ]);
        } catch (\Exception $e) {
            Log::error('Error getting order statistics: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء جلب الإحصائيات',
            ], 500);
        }
    }
}
