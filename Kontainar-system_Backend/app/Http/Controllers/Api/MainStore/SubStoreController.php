<?php

namespace App\Http\Controllers\Api\MainStore;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSubStoreRequest;
use App\Http\Requests\UpdateSubStoreRequest;
use App\Models\SubStore;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class SubStoreController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     * 
     * POST /api/v1/main-store/sub-stores
     * Body: { "hub_user_id": "123", "store_name": "Trader ABC" }
     */
    public function store(StoreSubStoreRequest $request): JsonResponse
    {
        try {
            // Check if sub-store already exists for this hub_user_id
            $existingSubStore = SubStore::where('hub_trader_id', $request->hub_user_id)->first();
            
            if ($existingSubStore) {
                return response()->json([
                    'success' => false,
                    'message' => 'Sub-store already exists for this hub user',
                    'data' => $existingSubStore
                ], 409);
            }

            // Generate unique code from store_name
            $code = Str::slug($request->store_name);
            $baseCode = $code;
            $counter = 1;
            
            // Ensure code is unique
            while (SubStore::where('code', $code)->exists()) {
                $code = $baseCode . '-' . $counter;
                $counter++;
            }

            // Create sub-store
            $subStore = SubStore::create([
                'name' => $request->store_name,
                'name_en' => $request->store_name, // Default to same as name
                'code' => $code,
                'description' => $request->description,
                'description_en' => $request->description_en,
                'hub_trader_id' => $request->hub_user_id,
                'status' => 'pending',
            ]);

            \Log::info('[SubStore] Created sub-store: ' . $subStore->id . ' for hub_user_id: ' . $request->hub_user_id);

            return response()->json([
                'success' => true,
                'message' => 'Sub-store created successfully',
                'data' => $subStore
            ], 201);

        } catch (\Exception $e) {
            \Log::error('[SubStore] Creation failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to create sub-store: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     * 
     * PUT /api/v1/main-store/sub-stores/{id}
     */
    public function update(UpdateSubStoreRequest $request, string $id): JsonResponse
    {
        try {
            $subStore = SubStore::findOrFail($id);

            $updateData = [];
            
            if ($request->has('store_name')) {
                $updateData['name'] = $request->store_name;
                $updateData['name_en'] = $request->store_name;
            }
            
            if ($request->has('description')) {
                $updateData['description'] = $request->description;
            }
            
            if ($request->has('description_en')) {
                $updateData['description_en'] = $request->description_en;
            }
            
            if ($request->has('status')) {
                $updateData['status'] = $request->status;
            }

            if (!empty($updateData)) {
                $subStore->update($updateData);
                \Log::info('[SubStore] Updated sub-store: ' . $id);
            }

            return response()->json([
                'success' => true,
                'message' => 'Sub-store updated successfully',
                'data' => $subStore->fresh()
            ]);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Sub-store not found'
            ], 404);
        } catch (\Exception $e) {
            \Log::error('[SubStore] Update failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to update sub-store: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
