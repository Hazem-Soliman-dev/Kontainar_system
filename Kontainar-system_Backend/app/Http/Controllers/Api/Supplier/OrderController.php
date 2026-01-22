<?php

namespace App\Http\Controllers\Api\Supplier;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Supplier;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class OrderController extends Controller
{
    /**
     * Get supplier from request
     */
    private function getSupplier(Request $request): ?Supplier
    {
        $user = $request->user();
        if (!$user) {
            return null;
        }

        // First try to find by hub_user_id (proper SSO integration)
        if ($user->hub_user_id) {
            $supplier = Supplier::findByHubUserId($user->hub_user_id);
            if ($supplier) {
                return $supplier;
            }
        }

        // Fallback: find supplier by user email (for testing/demo)
        $supplier = Supplier::where('email', $user->email)->first();
        if ($supplier) {
            return $supplier;
        }

        // For supplier role users, return the first available supplier (development only)
        if ($user->role === 'supplier') {
            return Supplier::active()->first();
        }

        return null;
    }

    /**
     * Display orders containing this supplier's products.
     */
    public function index(Request $request): JsonResponse
    {
        $supplier = $this->getSupplier($request);
        
        if (!$supplier) {
            return response()->json(['message' => 'Supplier not found'], 404);
        }

        // Get orders that contain products imported from this supplier
        $query = Order::whereHas('items', function ($q) use ($supplier) {
            $q->whereHas('product', function ($pq) use ($supplier) {
                $pq->whereHas('supplierProduct', function ($sq) use ($supplier) {
                    $sq->where('supplier_id', $supplier->id);
                });
            });
        })->with(['items.product.supplierProduct', 'subStore']);

        // Filter by status
        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        // Date range filter
        if ($request->has('from_date')) {
            $query->whereDate('created_at', '>=', $request->from_date);
        }
        if ($request->has('to_date')) {
            $query->whereDate('created_at', '<=', $request->to_date);
        }

        $orders = $query->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 15));

        // Transform orders to only show supplier's items
        $transformedOrders = $orders->getCollection()->map(function ($order) use ($supplier) {
            $supplierItems = $order->items->filter(function ($item) use ($supplier) {
                return $item->product && 
                       $item->product->supplierProduct && 
                       $item->product->supplierProduct->supplier_id == $supplier->id;
            });

            return [
                'id' => $order->id,
                'order_number' => $order->order_number ?? 'ORD-' . str_pad($order->id, 6, '0', STR_PAD_LEFT),
                'status' => $order->status,
                'sub_store' => $order->subStore ? [
                    'id' => $order->subStore->id,
                    'name' => $order->subStore->name,
                ] : null,
                'items' => $supplierItems->map(function ($item) {
                    return [
                        'id' => $item->id,
                        'product_id' => $item->product_id,
                        'product_name' => $item->product->name ?? 'Unknown',
                        'quantity' => $item->quantity,
                        'price' => $item->price,
                        'total' => $item->quantity * $item->price,
                    ];
                })->values(),
                'supplier_total' => $supplierItems->sum(fn($item) => $item->quantity * $item->price),
                'created_at' => $order->created_at,
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $transformedOrders,
            'meta' => [
                'current_page' => $orders->currentPage(),
                'last_page' => $orders->lastPage(),
                'per_page' => $orders->perPage(),
                'total' => $orders->total(),
            ],
        ]);
    }

    /**
     * Display the specified order.
     */
    public function show(Request $request, $id): JsonResponse
    {
        $supplier = $this->getSupplier($request);
        
        if (!$supplier) {
            return response()->json(['message' => 'Supplier not found'], 404);
        }

        $order = Order::whereHas('items', function ($q) use ($supplier) {
            $q->whereHas('product', function ($pq) use ($supplier) {
                $pq->whereHas('supplierProduct', function ($sq) use ($supplier) {
                    $sq->where('supplier_id', $supplier->id);
                });
            });
        })->with(['items.product.supplierProduct', 'subStore'])->find($id);

        if (!$order) {
            return response()->json(['message' => 'Order not found'], 404);
        }

        // Filter to only supplier's items
        $supplierItems = $order->items->filter(function ($item) use ($supplier) {
            return $item->product && 
                   $item->product->supplierProduct && 
                   $item->product->supplierProduct->supplier_id == $supplier->id;
        });

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $order->id,
                'order_number' => $order->order_number ?? 'ORD-' . str_pad($order->id, 6, '0', STR_PAD_LEFT),
                'status' => $order->status,
                'sub_store' => $order->subStore,
                'items' => $supplierItems->values(),
                'supplier_total' => $supplierItems->sum(fn($item) => $item->quantity * $item->price),
                'created_at' => $order->created_at,
                'updated_at' => $order->updated_at,
            ],
        ]);
    }

    /**
     * Get order statistics for supplier dashboard
     */
    public function stats(Request $request): JsonResponse
    {
        $supplier = $this->getSupplier($request);
        
        if (!$supplier) {
            return response()->json(['message' => 'Supplier not found'], 404);
        }

        $baseQuery = Order::whereHas('items', function ($q) use ($supplier) {
            $q->whereHas('product', function ($pq) use ($supplier) {
                $pq->whereHas('supplierProduct', function ($sq) use ($supplier) {
                    $sq->where('supplier_id', $supplier->id);
                });
            });
        });

        return response()->json([
            'success' => true,
            'data' => [
                'total_orders' => $baseQuery->count(),
                'pending_orders' => (clone $baseQuery)->where('status', 'pending')->count(),
                'processing_orders' => (clone $baseQuery)->where('status', 'processing')->count(),
                'completed_orders' => (clone $baseQuery)->where('status', 'completed')->count(),
            ],
        ]);
    }
}
