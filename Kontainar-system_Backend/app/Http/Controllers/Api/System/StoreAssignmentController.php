<?php

namespace App\Http\Controllers\Api\System;

use App\Http\Controllers\Controller;
use App\Models\SubStore;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Store Assignment Controller
 * 
 * Handles admin operations for assigning sub-stores to traders.
 * Also handles trader requests for store assignments.
 */
class StoreAssignmentController extends Controller
{
    /**
     * List all stores with assignment info (Admin)
     */
    public function index(Request $request): JsonResponse
    {
        $query = SubStore::with(['trader', 'assignedByUser']);

        // Filter by assignment status
        if ($request->has('assignment_status')) {
            $query->byAssignmentStatus($request->input('assignment_status'));
        }

        // Filter by store status
        if ($request->has('status')) {
            $query->where('status', $request->input('status'));
        }

        $stores = $query->orderBy('created_at', 'desc')->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $stores,
        ]);
    }

    /**
     * Get unassigned stores available for new traders
     */
    public function available(): JsonResponse
    {
        $stores = SubStore::unassigned()
            ->where('status', '!=', 'suspended')
            ->orderBy('name')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $stores,
        ]);
    }

    /**
     * Get pending assignment requests
     */
    public function pending(): JsonResponse
    {
        $stores = SubStore::pending()
            ->with(['trader'])
            ->orderBy('updated_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $stores,
        ]);
    }

    /**
     * Assign a store to a trader (Admin action)
     */
    public function assign(Request $request, SubStore $store): JsonResponse
    {
        $validated = $request->validate([
            'hub_trader_id' => 'required|string',
            'notes' => 'nullable|string|max:1000',
        ]);

        // Check if store is already assigned
        if ($store->isAssigned()) {
            return response()->json([
                'success' => false,
                'message' => 'Store is already assigned to another trader',
            ], 400);
        }

        // Check if trader already has a store (1:1 relationship)
        $existingStore = SubStore::assignedTo($validated['hub_trader_id'])->first();
        if ($existingStore) {
            return response()->json([
                'success' => false,
                'message' => 'Trader already has a store assigned',
                'existing_store' => $existingStore->only(['id', 'name', 'code']),
            ], 400);
        }

        // Perform assignment
        $store->assignTo(
            $validated['hub_trader_id'],
            $request->user()->id,
            $validated['notes'] ?? null
        );

        $store->load(['trader', 'assignedByUser']);

        return response()->json([
            'success' => true,
            'message' => 'Store assigned successfully',
            'data' => $store,
        ]);
    }

    /**
     * Revoke store assignment (Admin action)
     */
    public function revoke(Request $request, SubStore $store): JsonResponse
    {
        $validated = $request->validate([
            'notes' => 'nullable|string|max:1000',
        ]);

        if (!$store->isAssigned() && !$store->isPending()) {
            return response()->json([
                'success' => false,
                'message' => 'Store is not assigned to any trader',
            ], 400);
        }

        $store->revokeAssignment($validated['notes'] ?? null);

        return response()->json([
            'success' => true,
            'message' => 'Store assignment revoked',
            'data' => $store,
        ]);
    }

    /**
     * Approve a pending store request (Admin action)
     */
    public function approve(Request $request, SubStore $store): JsonResponse
    {
        if (!$store->isPending()) {
            return response()->json([
                'success' => false,
                'message' => 'Store does not have a pending request',
            ], 400);
        }

        $validated = $request->validate([
            'notes' => 'nullable|string|max:1000',
        ]);

        // Get the trader ID from the pending request
        $hubTraderId = $store->hub_trader_id;

        // Perform assignment
        $store->assignTo(
            $hubTraderId,
            $request->user()->id,
            $validated['notes'] ?? 'Approved from pending request'
        );

        $store->load(['trader', 'assignedByUser']);

        return response()->json([
            'success' => true,
            'message' => 'Store request approved and assigned',
            'data' => $store,
        ]);
    }

    /**
     * Reject a pending store request (Admin action)
     */
    public function reject(Request $request, SubStore $store): JsonResponse
    {
        if (!$store->isPending()) {
            return response()->json([
                'success' => false,
                'message' => 'Store does not have a pending request',
            ], 400);
        }

        $validated = $request->validate([
            'notes' => 'nullable|string|max:1000',
        ]);

        // Clear the pending request
        $store->hub_trader_id = null;
        $store->assignment_status = SubStore::ASSIGNMENT_UNASSIGNED;
        $store->assignment_notes = $validated['notes'] ?? 'Request rejected';
        $store->save();

        return response()->json([
            'success' => true,
            'message' => 'Store request rejected',
            'data' => $store,
        ]);
    }

    /**
     * Request a store assignment (Trader action)
     */
    public function requestStore(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'store_id' => 'required|exists:sub_stores,id',
        ]);

        $user = $request->user();

        // Check if trader already has a store
        $existingStore = SubStore::assignedTo($user->hub_user_id)->first();
        if ($existingStore) {
            return response()->json([
                'success' => false,
                'message' => 'You already have a store assigned',
                'your_store' => $existingStore->only(['id', 'name', 'code']),
            ], 400);
        }

        // Check if trader has a pending request
        $pendingStore = SubStore::where('hub_trader_id', $user->hub_user_id)
            ->pending()
            ->first();
        if ($pendingStore) {
            return response()->json([
                'success' => false,
                'message' => 'You already have a pending store request',
                'pending_store' => $pendingStore->only(['id', 'name', 'code']),
            ], 400);
        }

        $store = SubStore::findOrFail($validated['store_id']);

        // Check if store is available
        if (!$store->isAvailable()) {
            return response()->json([
                'success' => false,
                'message' => 'Store is not available for assignment',
            ], 400);
        }

        // Create pending request
        $store->markPending($user->hub_user_id);

        return response()->json([
            'success' => true,
            'message' => 'Store request submitted and pending approval',
            'data' => $store,
        ]);
    }

    /**
     * Get current trader's store (Trader action)
     */
    public function myStore(Request $request): JsonResponse
    {
        $user = $request->user();

        if (!$user->hub_user_id) {
            return response()->json([
                'success' => false,
                'message' => 'User not linked to Hub account',
            ], 400);
        }

        $store = SubStore::assignedTo($user->hub_user_id)->first();

        if (!$store) {
            // Check for pending request
            $pendingStore = SubStore::where('hub_trader_id', $user->hub_user_id)
                ->pending()
                ->first();

            return response()->json([
                'success' => true,
                'data' => null,
                'pending' => $pendingStore,
                'message' => $pendingStore 
                    ? 'Your store request is pending approval' 
                    : 'No store assigned yet',
            ]);
        }

        return response()->json([
            'success' => true,
            'data' => $store,
        ]);
    }
}
