<?php

namespace App\Http\Controllers\Api\System;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Order;
use App\Models\User;
use App\Models\SubStore;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Carbon\Carbon;

class DashboardController extends Controller
{
    /**
     * Get dashboard statistics
     */
    public function statistics(Request $request): JsonResponse
    {
        try {
            $range = $request->get('range', '30d');
            $days = match ($range) {
                '7d' => 7,
                '90d' => 90,
                default => 30,
            };

            $startDate = Carbon::now()->subDays($days)->startOfDay();

            // 1. Overview Statistics
            $totalProducts = Product::count();

            $lowStockProducts = Product::whereNotNull('stock')
                ->where('stock', '>', 0)
                ->where('stock', '<', 10)
                ->count();

            $totalCustomers = 0;
            try {
                $totalCustomers = User::where('role', 'customer')->count();
            } catch (\Exception $e) { /* Ignore if field missing */
            }

            $activeStores = 0;
            if (\Schema::hasTable('sub_stores')) {
                $activeStores = SubStore::where('status', 'active')->count();
            }

            // Order Statistics
            $totalOrders = 0;
            $pendingOrders = 0;
            $totalRevenue = 0;
            $todayRevenue = 0;
            $recentOrders = [];

            if (class_exists(Order::class) && \Schema::hasTable('orders')) {
                $ordersQuery = Order::query(); // Base query

                $totalOrders = (clone $ordersQuery)->count(); // All time or just range? usually All Time for "Total Orders" KPI
                $pendingOrders = (clone $ordersQuery)->where('status', 'pending')->count();
                $totalRevenue = (clone $ordersQuery)->where('status', '!=', 'cancelled')->sum('total_amount'); // using total_amount based on model
                $todayRevenue = (clone $ordersQuery)->whereDate('created_at', Carbon::today())
                    ->where('status', '!=', 'cancelled')
                    ->sum('total_amount');

                // Recent Orders list
                $recentOrders = Order::with('customer') // relationship name 'customer' in model returns User
                    ->orderBy('created_at', 'desc')
                    ->take(5)
                    ->get()
                    ->map(function ($order) {
                        $customerName = 'زائر';
                        if ($order->customer && is_a($order->customer, User::class)) {
                            $customerName = $order->customer->name;
                        } elseif (is_array($order->customer) && isset($order->customer['name'])) {
                            $customerName = $order->customer['name'];
                        } elseif (is_string($order->customer)) {
                            // Sometimes stored as JSON string or plain string
                            $decoded = json_decode($order->customer, true);
                            $customerName = $decoded['name'] ?? $order->customer;
                        }

                        return [
                            'id' => '#' . str_pad($order->id, 5, '0', STR_PAD_LEFT),
                            'customer' => $customerName,
                            'amount' => $order->total_amount,
                            'status' => $this->translateStatus($order->status),
                            'date' => $order->created_at->format('Y-m-d H:i'),
                        ];
                    });
            }

            // 2. Chart Data (Daily Stats)
            $chartData = $this->getDailyStats($startDate, $days);

            // 3. Top Products (Calculated from Orders items)
            $topProducts = $this->getTopProductsFromOrders($startDate);

            // 4. Alerts (Smart Alerts)
            $alerts = [];
            if ($lowStockProducts > 0) {
                $alerts[] = [
                    'type' => 'warning',
                    'message' => 'يوجد ' . $lowStockProducts . ' منتج وصل للحد الأدنى للمخزون',
                    'action' => 'إدارة المخزون',
                    'link' => '/system/inventory/stock'
                ];
            }
            if ($pendingOrders > 0) {
                $alerts[] = [
                    'type' => 'info',
                    'message' => 'لديك ' . $pendingOrders . ' طلبات جديدة بانتظار الموافقة',
                    'action' => 'الطلبات',
                    'link' => '/system/orders/list'
                ];
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'overview' => [
                        'totalOrders' => $totalOrders,
                        'totalRevenue' => round($totalRevenue, 2),
                        'totalProducts' => $totalProducts,
                        'totalCustomers' => $totalCustomers,
                        'activeStores' => $activeStores,
                        'pendingOrders' => $pendingOrders,
                        'lowStockItems' => $lowStockProducts,
                        'todayRevenue' => round($todayRevenue, 2),
                    ],
                    'charts' => $chartData,
                    'recentOrders' => $recentOrders,
                    'topProducts' => $topProducts,
                    'alerts' => $alerts,
                    'range' => $range,
                ],
            ]);
        } catch (\Exception $e) {
            Log::error('Error getting dashboard statistics:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء جلب إحصائيات لوحة التحكم',
                'debug' => $e->getMessage()
            ], 500);
        }
    }

    private function getDailyStats($startDate, $days)
    {
        // Arrays filled with 0 for all days
        $dates = [];
        for ($i = 0; $i <= $days; $i++) {
            $dates[] = Carbon::now()->subDays($days - $i)->format('Y-m-d');
        }

        $dailyStats = [];

        // Fetch raw data grouped by date
        if (class_exists(Order::class) && \Schema::hasTable('orders')) {
            $rawStats = Order::where('created_at', '>=', $startDate)
                ->where('status', '!=', 'cancelled')
                ->select([
                    DB::raw('DATE(created_at) as date'),
                    DB::raw('SUM(total_amount) as revenue'),
                    DB::raw('COUNT(*) as count')
                ])
                ->groupBy('date')
                ->get()
                ->keyBy('date');

            // Fill missing days
            foreach ($dates as $date) {
                $stat = $rawStats->get($date);
                $dailyStats[] = [
                    'date' => $date,
                    'revenue' => $stat ? (float)$stat->revenue : 0,
                    'orders' => $stat ? (int)$stat->count : 0,
                ];
            }
        }

        return $dailyStats;
    }

    private function getTopProductsFromOrders($startDate)
    {
        // Since items are JSON, we have to fetch recent orders and process in PHP
        // Optimization: limit to last 100-200 orders to avoid memory overflow on huge datasets
        // For a real huge production system, this should be an aggregated table.

        if (!class_exists(Order::class) || !\Schema::hasTable('orders')) {
            return [];
        }

        $orders = Order::where('created_at', '>=', $startDate)
            ->where('status', '!=', 'cancelled')
            ->select('items', 'created_at')
            ->take(200)
            ->get();

        $productStats = [];

        foreach ($orders as $order) {
            $items = is_string($order->items) ? json_decode($order->items, true) : $order->items;

            if (!is_array($items)) continue;

            foreach ($items as $item) {
                // Determine ID (some formats use 'product_id', some 'id')
                $id = $item['product_id'] ?? $item['id'] ?? null;
                if (!$id) continue;

                if (!isset($productStats[$id])) {
                    $productStats[$id] = [
                        'id' => $id,
                        'name' => $item['name'] ?? 'Unknown Product',
                        'price' => $item['price'] ?? 0,
                        'sold' => 0,
                        'revenue' => 0
                    ];
                }

                $qty = $item['quantity'] ?? $item['qty'] ?? 1;
                $productStats[$id]['sold'] += $qty;
                $productStats[$id]['revenue'] += ($item['price'] ?? 0) * $qty;
            }
        }

        // Sort by sold quantity
        usort($productStats, function ($a, $b) {
            return $b['sold'] <=> $a['sold'];
        });

        // Add growth mock or calculate if possible (too complex for now, leaving as 0)
        // Return top 5
        return array_slice($productStats, 0, 5);
    }
    /**
     * Translate order status to Arabic
     */
    private function translateStatus(string $status): string
    {
        return match($status) {
            'pending' => 'معلقة',
            'processing' => 'جاري التجهيز',
            'shipped' => 'تم الشحن',
            'delivered' => 'تم التسليم',
            'cancelled' => 'ملغاة',
            'refunded' => 'طلبات استعادة',
            default => $status,
        };
    }
}
