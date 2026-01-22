<?php

namespace App\Http\Controllers\Api\MainStore;

use App\Http\Controllers\Controller;
use App\Models\SubStore;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Main Store Management Controller
 * 
 * Handles main store admin operations including:
 * - Sub-store analytics and statistics
 * - Sub-store order management
 * - High-level overview across all sub-stores
 */
class MainStoreManagementController extends Controller
{
    /**
     * Get aggregated analytics for all sub-stores
     */
    public function substoreAnalytics(): JsonResponse
    {
        $analytics = [
            'total_substores' => SubStore::count(),
            'active_substores' => SubStore::where('status', 'active')->count(),
            'pending_substores' => SubStore::where('assignment_status', 'pending')->count(),
            'total_orders' => Order::whereNotNull('sub_store_id')->count(),
            'pending_orders' => Order::whereNotNull('sub_store_id')
                ->where('status', 'pending')
                ->count(),
            'total_revenue' => Order::whereNotNull('sub_store_id')
                ->where('status', '!=', 'cancelled')
                ->sum('total_amount'),
        ];

        // Get orders by status
        $ordersByStatus = Order::whereNotNull('sub_store_id')
            ->select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->get()
            ->pluck('count', 'status');

        // Get top performing sub-stores
        $topSubstores = SubStore::select('sub_stores.*')
            ->withCount(['orders as total_orders'])
            ->withSum(['orders as total_revenue' => function($q) {
                $q->where('status', '!=', 'cancelled');
            }], 'total_amount')
            ->orderByDesc('total_revenue')
            ->limit(5)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'analytics' => $analytics,
                'orders_by_status' => $ordersByStatus,
                'top_substores' => $topSubstores,
            ],
        ]);
    }

    /**
     * Get statistics for a specific sub-store
     */
    public function substoreStats($id): JsonResponse
    {
        $subStore = SubStore::findOrFail($id);

        $stats = [
            'store' => $subStore,
            'total_orders' => $subStore->orders()->count(),
            'pending_orders' => $subStore->orders()->where('status', 'pending')->count(),
            'completed_orders' => $subStore->orders()->where('status', 'completed')->count(),
            'total_revenue' => $subStore->orders()
                ->where('status', '!=', 'cancelled')
                ->sum('total_amount'),
            'this_month_orders' => $subStore->orders()
                ->whereMonth('created_at', now()->month)
                ->count(),
            'this_month_revenue' => $subStore->orders()
                ->whereMonth('created_at', now()->month)
                ->where('status', '!=', 'cancelled')
                ->sum('total_amount'),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }

    /**
     * Get all orders from all sub-stores
     */
    public function allSubstoreOrders(Request $request): JsonResponse
    {
        $query = Order::whereNotNull('sub_store_id')
            ->with(['subStore', 'customer']);

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Filter by sub-store
        if ($request->has('sub_store_id')) {
            $query->where('sub_store_id', $request->sub_store_id);
        }

        // Filter by date range
        if ($request->has('from_date')) {
            $query->whereDate('created_at', '>=', $request->from_date);
        }
        if ($request->has('to_date')) {
            $query->whereDate('created_at', '<=', $request->to_date);
        }

        $orders = $query->orderByDesc('created_at')
            ->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => $orders,
        ]);
    }

    /**
     * Get orders for a specific sub-store
     */
    public function substoreOrders($id, Request $request): JsonResponse
    {
        $subStore = SubStore::findOrFail($id);

        $query = $subStore->orders()->with(['customer']);

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $orders = $query->orderByDesc('created_at')
            ->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => $orders,
        ]);
    }

    /**
     * Update order status from main store
     */
    public function updateOrderStatus($id, Request $request): JsonResponse
    {
        $request->validate([
            'status' => 'required|string|in:pending,processing,shipped,delivered,completed,cancelled',
        ]);

        $order = Order::findOrFail($id);
        $order->status = $request->status;
        $order->save();

        return response()->json([
            'success' => true,
            'message' => 'Order status updated successfully',
            'data' => $order->load(['subStore', 'customer']),
        ]);
    }

    /**
     * Get list of all sub-stores with summary stats
     */
    public function substoresList(Request $request): JsonResponse
    {
        $query = SubStore::query()
            ->withCount(['orders as total_orders'])
            ->withSum(['orders as total_revenue' => function($q) {
                $q->where('status', '!=', 'cancelled');
            }], 'total_amount')
            ->withCount(['orders as pending_orders' => function($q) {
                $q->where('status', 'pending');
            }]);

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Filter by assignment status
        if ($request->has('assignment_status')) {
            $query->where('assignment_status', $request->assignment_status);
        }

        $substores = $query->orderByDesc('created_at')
            ->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => $substores,
        ]);
    }
}
