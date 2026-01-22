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

        // 3. Idempotency Check
        // Check if order already exists with this idempotency key and tenant
        // Assuming we store idempotency_key in orders table or a separate log. 
        // For MVP, we'll check distinct 'external_id' if we map it to local_order_id.
        
        $existingOrder = Order::where('sub_store_id', $subStore->id)
            ->where('notes', 'LIKE', '%Idempotency Key: ' . $validated['idempotency_key'] . '%') // Temporary storage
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
            $order->notes = "Local Order ID: " . $validated['metadata']['local_order_id'] . "\nIdempotency Key: " . $validated['idempotency_key'];
            $order->save();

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
