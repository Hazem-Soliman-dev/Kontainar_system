<?php

namespace App\Http\Controllers\Api\MainStore;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\SubStore;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    /**
     * Get dashboard statistics
     */
    public function stats(Request $request): JsonResponse
    {
        try {
            // General Stats
            $totalOrders = Order::count();
            $totalRevenue = Order::where('status', '!=', 'cancelled')->sum('total_amount') ?? 0;
            $totalProducts = Product::count();
            $totalCustomers = User::where('role', 'customer')->count();
            
            // Order Status Stats
            $pendingOrders = Order::where('status', 'pending')->count();
            $processingOrders = Order::where('status', 'processing')->count();
            $completedOrders = Order::where('status', 'completed')->count();
            
            // Sub-store Stats
            $activeStores = SubStore::where('status', 'active')->count();

            // Recent Orders
            $recentOrders = Order::with('customer:id,name,email')
                ->latest()
                ->take(5)
                ->get(['id', 'order_number', 'customer_id', 'total_amount', 'status', 'created_at']);

            return response()->json([
                'success' => true,
                'data' => [
                    'stats' => [
                        'total_orders' => $totalOrders,
                        'total_revenue' => $totalRevenue,
                        'total_products' => $totalProducts,
                        'total_customers' => $totalCustomers,
                        'pending_orders' => $pendingOrders,
                        'processing_orders' => $processingOrders,
                        'completed_orders' => $completedOrders,
                        'active_stores' => $activeStores,
                    ],
                    'recent_orders' => $recentOrders
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch dashboard stats',
                'error' => config('app.debug') ? $e->getMessage() : 'Internal error'
            ], 500);
        }
    }

    /**
     * Get revenue analytics
     */
    public function revenue(Request $request): JsonResponse
    {
        try {
            $period = $request->get('period', 'yearly');
            
            if ($period === 'yearly') {
                // Monthly revenue for the current year
                $revenueData = Order::where('status', '!=', 'cancelled')
                    ->whereYear('created_at', Carbon::now()->year)
                    ->select(
                        DB::raw('MONTH(created_at) as month'),
                        DB::raw('SUM(total_amount) as revenue')
                    )
                    ->groupBy('month')
                    ->orderBy('month')
                    ->get();

                // Format for chart (12 months)
                $formattedData = array_fill(1, 12, 0);
                foreach ($revenueData as $data) {
                    $formattedData[$data->month] = $data->revenue;
                }

                return response()->json([
                    'success' => true,
                    'data' => [
                        'labels' => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                        'values' => array_values($formattedData),
                        'total' => array_sum($formattedData)
                    ]
                ]);
            }
            
            // Add other periods if needed (monthly, weekly, etc.)
            
            return response()->json([
                'success' => false,
                'message' => 'Invalid period specified'
            ], 400);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch revenue analytics',
                'error' => config('app.debug') ? $e->getMessage() : 'Internal error'
            ], 500);
        }
    }
}
