<?php

namespace App\Http\Controllers\Api\Integration;

use App\Http\Controllers\Controller;
use App\Models\SubStore;
use App\Models\Order;
use App\Models\User; // Assuming customer is a User or we create one
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class OrderController extends Controller
{
    /**
     * Receive an order from a sub-store.
     *
     * @param Request $request
     * @param string $tenantId
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(Request $request, $tenantId)
    {
        // 1. Validate Tenant & Auth
        $subStore = SubStore::where('code', $tenantId)->first();
        if (!$subStore) return response()->json(['error' => 'Tenant not found'], 404);

        $token = $request->header('X-Tenant-Token');
        if ($subStore->api_token && $token !== $subStore->api_token) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        // 2. Validate Payload
        $validated = $request->validate([
            'idempotency_key' => 'required|string',
            'customer.email' => 'required|email',
            'customer.name' => 'required|string',
            'items' => 'required|array',
            'items.*.erp_product_id' => 'required',
            'items.*.qty' => 'required|integer|min:1',
            'items.*.price' => 'required|numeric',
            'total' => 'required|numeric',
            'metadata.local_order_id' => 'required',
        ]);

        // 3. Idempotency Check - using dedicated indexed column
        $existingOrder = Order::where('sub_store_id', $subStore->id)
            ->where('idempotency_key', $validated['idempotency_key'])
            ->first();

        if ($existingOrder) {
            return response()->json([
                'status' => 'accepted',
                'erp_order_id' => $existingOrder->id,
                'message' => 'Order already processed (Idempotent)',
            ]);
        }

        // 4. Create Order
        DB::beginTransaction();
        try {
            $customer = User::where('email', $validated['customer']['email'])->first();

            $order = new Order();
            $order->order_number = 'ORD-' . strtoupper($subStore->code) . '-' . str_pad(rand(0, 999999), 6, '0', STR_PAD_LEFT);
            $order->sub_store_id = $subStore->id;
            $order->customer_id = $customer ? $customer->id : null;
            $order->customer = $validated['customer'];
            $order->items = $validated['items'];
            $order->subtotal = $validated['total'];
            $order->total_amount = $validated['total'];
            $order->status = 'pending';
            $order->idempotency_key = $validated['idempotency_key'];
            $order->notes = "Local Order ID: " . $validated['metadata']['local_order_id'];
            
            // Link Supplier from products (using first item's supplier for simplicity)
            $firstItem = $validated['items'][0] ?? null;
            if ($firstItem && !empty($firstItem['erp_product_id'])) {
                $product = \App\Models\Product::find($firstItem['erp_product_id']);
                if ($product) {
                    $order->supplier_id = $product->supplier_id;
                }
            }
            
            $order->save();

            // Create OrderItems and Deduct Stock
            foreach ($validated['items'] as $item) {
                $productId = $item['erp_product_id'] ?? null;
                $product = $productId ? \App\Models\Product::find($productId) : null;
                
                // 1. Create Relational Order Item
                \App\Models\OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $productId,
                    'supplier_id' => $product ? $product->supplier_id : null,
                    'product_name' => $product ? ($product->name['en'] ?? 'Product') : 'Unknown',
                    'quantity' => $item['qty'],
                    'price' => $item['price'],
                    'total' => $item['qty'] * $item['price'],
                ]);

                // 2. Deduct Stock
                if ($product) {
                    $product->decrement('stock', $item['qty']);
                }
            }

            DB::commit();

            return response()->json([
                'status' => 'accepted',
                'erp_order_id' => $order->id,
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Order Sync Failed: ' . $e->getMessage());
            return response()->json(['error' => 'Internal Server Error'], 500);
        }
    }
}
