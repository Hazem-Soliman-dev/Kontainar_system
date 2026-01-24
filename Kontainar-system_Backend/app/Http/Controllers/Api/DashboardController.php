<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\SubStore;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Dashboard Statistics Controller
 * 
 * Provides dashboard statistics for suppliers and sub-stores
 */
class DashboardController extends Controller
{
    /**
     * Get supplier dashboard statistics
     */
    public function getSupplierStats(Request $request, $supplierId): JsonResponse
    {
        try {
            // Get order statistics
            $orderStats = Order::where('supplier_id', $supplierId)
                ->selectRaw('
                    COUNT(*) as total_orders,
                    SUM(CASE WHEN status = "pending" THEN 1 ELSE 0 END) as pending_orders,
                    SUM(CASE WHEN status = "processing" THEN 1 ELSE 0 END) as processing_orders,
                    SUM(CASE WHEN status = "completed" THEN 1 ELSE 0 END) as completed_orders,
                    SUM(total_amount) as total_revenue,
                    AVG(total_amount) as avg_order_value
                ')
                ->first();

            // Get product count
            $productCount = Product::where('supplier_id', $supplierId)->count();

            // Get monthly revenue for the chart
            $monthlyRevenue = Order::where('supplier_id', $supplierId)
                ->where('status', 'completed')
                ->whereYear('created_at', date('Y'))
                ->selectRaw('MONTH(created_at) as month, SUM(total_amount) as revenue')
                ->groupBy('month')
                ->orderBy('month')
                ->get();

            // Fill in missing months with 0
            $revenueByMonth = array_fill(1, 12, 0);
            foreach ($monthlyRevenue as $item) {
                $revenueByMonth[$item->month] = $item->revenue;
            }

            // Get top selling products
            $topProducts = Product::where('supplier_id', $supplierId)
                ->orderBy('created_at', 'desc')
                ->take(5)
                ->get(['id', 'name', 'wholesale_price as price', 'stock']);

            // Get recent orders
            $recentOrders = Order::where('supplier_id', $supplierId)
                ->with('customer:id,name,email')
                ->orderBy('created_at', 'desc')
                ->take(10)
                ->get(['id', 'order_number', 'customer_id', 'total_amount', 'status', 'created_at']);

            return response()->json([
                'success' => true,
                'data' => [
                    'stats' => [
                        'total_orders' => $orderStats->total_orders ?? 0,
                        'pending_orders' => $orderStats->pending_orders ?? 0,
                        'processing_orders' => $orderStats->processing_orders ?? 0,
                        'completed_orders' => $orderStats->completed_orders ?? 0,
                        'total_revenue' => $orderStats->total_revenue ?? 0,
                        'avg_order_value' => $orderStats->avg_order_value ?? 0,
                        'total_products' => $productCount,
                        'rating' => 4.5, // Would come from reviews
                        'on_time_delivery' => 95, // Would come from shipping data
                        'response_time' => 2, // hours
                    ],
                    'monthly_revenue' => array_values($revenueByMonth),
                    'top_products' => $topProducts,
                    'recent_orders' => $recentOrders,
                ],
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch supplier stats',
                'error' => config('app.debug') ? $e->getMessage() : 'Internal error',
            ], 500);
        }
    }

    /**
     * Get sub-store dashboard statistics
     */
    public function getSubStoreStats(Request $request, $storeId): JsonResponse
    {
        try {
            $store = SubStore::findOrFail($storeId);

            // Get order statistics for this sub-store
            $orderStats = Order::where('sub_store_id', $storeId)
                ->selectRaw('
                    COUNT(*) as total_orders,
                    SUM(CASE WHEN status = "pending" THEN 1 ELSE 0 END) as pending_orders,
                    SUM(CASE WHEN status = "processing" THEN 1 ELSE 0 END) as processing_orders,
                    SUM(CASE WHEN status = "completed" THEN 1 ELSE 0 END) as completed_orders,
                    SUM(total_amount) as total_revenue,
                    AVG(total_amount) as avg_order_value
                ')
                ->first();

            // Get customer count (unique customers who ordered from this store)
            $customerCount = Order::where('sub_store_id', $storeId)
                ->distinct('customer_id')
                ->count('customer_id');

            // Get monthly revenue for chart
            $monthlyRevenue = Order::where('sub_store_id', $storeId)
                ->where('status', 'completed')
                ->whereYear('created_at', date('Y'))
                ->selectRaw('MONTH(created_at) as month, SUM(total_amount) as revenue')
                ->groupBy('month')
                ->orderBy('month')
                ->get();

            $revenueByMonth = array_fill(1, 12, 0);
            foreach ($monthlyRevenue as $item) {
                $revenueByMonth[$item->month] = $item->revenue;
            }

            // Weekly stats (last 7 days)
            $weeklyStats = Order::where('sub_store_id', $storeId)
                ->where('created_at', '>=', now()->subDays(7))
                ->selectRaw('DATE(created_at) as date, COUNT(*) as orders, SUM(total_amount) as revenue')
                ->groupBy('date')
                ->orderBy('date')
                ->get();

            // Recent orders
            $recentOrders = Order::where('sub_store_id', $storeId)
                ->with('customer:id,name,email')
                ->orderBy('created_at', 'desc')
                ->take(10)
                ->get(['id', 'order_number', 'customer_id', 'total_amount', 'status', 'created_at']);

            return response()->json([
                'success' => true,
                'data' => [
                    'store' => [
                        'id' => $store->id,
                        'name' => $store->name,
                        'status' => $store->status,
                    ],
                    'stats' => [
                        'total_orders' => $orderStats->total_orders ?? 0,
                        'pending_orders' => $orderStats->pending_orders ?? 0,
                        'processing_orders' => $orderStats->processing_orders ?? 0,
                        'completed_orders' => $orderStats->completed_orders ?? 0,
                        'total_revenue' => $orderStats->total_revenue ?? 0,
                        'avg_order_value' => $orderStats->avg_order_value ?? 0,
                        'total_customers' => $customerCount,
                        'gmv' => $orderStats->total_revenue ?? 0,
                    ],
                    'monthly_revenue' => array_values($revenueByMonth),
                    'weekly_stats' => $weeklyStats,
                    'recent_orders' => $recentOrders,
                ],
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch sub-store stats',
                'error' => config('app.debug') ? $e->getMessage() : 'Internal error',
            ], 500);
        }
    }

    /**
     * Get current user's supplier dashboard (for users logging in via SSO)
     */
    public function getMySupplierStats(Request $request): JsonResponse
    {
        $user = $request->user();
        
        if (!$user || $user->role !== 'supplier') {
            return response()->json([
                'success' => false,
                'message' => 'Not authorized as supplier',
            ], 403);
        }

        // Resolve Supplier
        $supplier = \App\Models\Supplier::where('hub_user_id', $user->hub_user_id)
            ->orWhere('user_id', $user->id)
            ->first();

        if (!$supplier) {
            return response()->json([
                'success' => false,
                'message' => 'Supplier profile not found for this user',
            ], 404);
        }

        return $this->getSupplierStats($request, $supplier->id);
    }
}
