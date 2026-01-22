<?php

namespace App\Services;

use App\Models\SubStore;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class WebhookService
{
    /**
     * Dispatch an event to a specific sub-store.
     *
     * @param SubStore $subStore
     * @param string $event Event name (e.g. product.updated)
     * @param array $data Payload data
     * @return void
     */
    public function dispatch(SubStore $subStore, string $event, array $data)
    {
        if (!$subStore->webhook_url || !$subStore->webhook_secret) {
            return;
        }

        // We should dispatch this to a queue
        dispatch(new \App\Jobs\SendWebhookJob($subStore, $event, $data));
    }

    /**
     * Send the webhook (synchronously - used by Job).
     */
    public function send(SubStore $subStore, string $event, array $data)
    {
        $payload = [
            'event' => $event,
            'timestamp' => now()->toIso8601String(),
            'data' => $data,
        ];
        
        $jsonPayload = json_encode($payload);
        $signature = hash_hmac('sha256', $jsonPayload, $subStore->webhook_secret);

        try {
            $response = Http::withHeaders([
                'Content-Type' => 'application/json',
                'X-ERP-Signature' => $signature,
                'X-ERP-Event' => $event,
            ])->timeout(5)->post($subStore->webhook_url, $payload);

            if ($response->successful()) {
                Log::info("Webhook sent to {$subStore->code}: {$event}");
            } else {
                Log::warning("Webhook failed for {$subStore->code}: {$event}. Status: " . $response->status());
            }
        } catch (\Exception $e) {
            Log::error("Webhook exception for {$subStore->code}: " . $e->getMessage());
            // Job retry logic will handle this if thrown
            throw $e;
        }
    }
}
