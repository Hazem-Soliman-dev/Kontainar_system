<?php

namespace App\Http\Controllers\Api\System;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class OrderController extends Controller
{
    /**
     * Get order statistics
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
            
            // Payment statistics
            $paid = Order::where('payment_status', 'paid')->count();
            $paymentPending = Order::where('payment_status', 'pending')->count();
            $paymentFailed = Order::where('payment_status', 'failed')->count();
            $refunded = Order::where('payment_status', 'refunded')->count();
            
            // Revenue calculation
            $totalRevenue = Order::where('payment_status', 'paid')->sum('total_amount') ?? 0;
            $todayRevenue = Order::where('payment_status', 'paid')
                ->whereDate('created_at', Carbon::today())
                ->sum('total_amount') ?? 0;
            $monthRevenue = Order::where('payment_status', 'paid')
                ->whereMonth('created_at', Carbon::now()->month)
                ->whereYear('created_at', Carbon::now()->year)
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
                    'paid' => $paid,
                    'paymentPending' => $paymentPending,
                    'paymentFailed' => $paymentFailed,
                    'refunded' => $refunded,
                    'totalRevenue' => round($totalRevenue, 2),
                    'todayRevenue' => round($todayRevenue, 2),
                    'monthRevenue' => round($monthRevenue, 2),
                ],
            ]);
        } catch (\Exception $e) {
            Log::error('Error getting order statistics:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء جلب إحصائيات الطلبات',
            ], 500);
        }
    }

    /**
     * Display a listing of the orders.
     */
    public function index(Request $request)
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
    public function show($id)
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
}
