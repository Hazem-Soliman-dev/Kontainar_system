<?php

namespace App\Observers;

use App\Models\Product;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class ProductObserver
{
    /**
     * Handle the Product "updated" event.
     */
    public function updated(Product $product): void
    {
        // Find all published instances of this product
        $publishedProducts = $product->publishedProducts()->with('subStore')->get();

        foreach ($publishedProducts as $published) {
            $subStore = $published->subStore;
            
            if ($subStore && $subStore->webhook_url) {
                // Dispatch job or send immediately
                // For MVP, sending immediately (in background job would be better)
                $this->sendWebhook($subStore, $product, $published);
            }
        }
    }

    protected function sendWebhook($subStore, $product, $published)
    {
        try {
            $payload = [
                'event' => 'product.updated',
                'data' => [
                    'erp_product_id' => $product->id,
                    'sku' => $product->sku,
                    'name' => $product->name, // Translatable
                    'description' => $product->description,
                    'price' => $published->main_store_price, // Use store-specific price
                    'stock' => $product->stock,
                    'image' => $product->main_image,
                ]
            ];

            $response = Http::timeout(5)
                ->withHeaders([
                    // Add signature header if secret exists
                    // 'X-Hub-Signature' => ... 
                ])
                ->post($subStore->webhook_url, $payload);

            Log::info("Webhook sent to {$subStore->code}: {$response->status()}");
        } catch (\Exception $e) {
            Log::error("Webhook failed for {$subStore->code}: " . $e->getMessage());
        }
    }
}
