<?php

namespace App\Http\Controllers\Api\SubStore;

use App\Http\Controllers\Controller;
use App\Models\SubStore;
use App\Models\PublishedProduct;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        // Handle both route parameters names
        $storeId = $request->route('subStore') ?? $request->route('storeId');
        
        if (!$storeId) {
            return response()->json(['message' => 'Store ID required'], 400);
        }

        $subStore = SubStore::findOrFail($storeId);
        
        $query = $subStore->publishedProducts()
            ->with(['product.brand', 'product.storeType', 'product.mainCategory']) // Eager load relationships
            ->where('status', 'published')
            ->whereHas('product', function($q) {
                $q->where('enabled', true);
            });

        // Search
        if ($request->has('search')) {
            $search = $request->search;
            $query->whereHas('product', function($q) use ($search) {
                $q->where('name->en', 'like', "%{$search}%")
                  ->orWhere('name->ar', 'like', "%{$search}%");
            });
        }

        // Category Filter
        if ($request->has('category')) {
             // Implementation for category filter
        }

        $products = $query->paginate($request->input('per_page', 12));

        // Transform products to include store-specific price
        $products->getCollection()->transform(function ($published) {
            $product = $published->product;
            // Add store-specific data
            $product->price = $published->main_store_price;
            $product->published_at = $published->published_at;
            // Ensure image URL is absolute or valid
            return $product;
        });

        return response()->json($products);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, $id)
    {
        $storeId = $request->route('subStore') ?? $request->route('storeId');
        $subStore = SubStore::findOrFail($storeId);

        $published = $subStore->publishedProducts()
            ->where('product_id', $id)
            ->orWhere('id', $id) // specific published product ID or original product ID? Usually product ID.
            ->with(['product.brand', 'product.storeType', 'product.mainCategory'])
            ->firstOrFail();

        $product = $published->product;
        $product->price = $published->main_store_price;

        return response()->json($product);
    }

    /**
     * Public alias for index
     */
    public function published(Request $request)
    {
        return $this->index($request);
    }
}
