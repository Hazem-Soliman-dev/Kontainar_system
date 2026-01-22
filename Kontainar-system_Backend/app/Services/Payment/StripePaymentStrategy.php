<?php

namespace App\Services\Payment;

use Illuminate\Support\Str;

class StripePaymentStrategy implements PaymentGatewayInterface
{
    protected $secretKey;

    public function __construct()
    {
        $this->secretKey = config('services.stripe.secret');
    }

    public function charge($amount, array $data = [])
    {
        // Check if Stripe library is installed and key is set
        if (class_exists(\Stripe\Stripe::class) && $this->secretKey) {
            try {
                \Stripe\Stripe::setApiKey($this->secretKey);

                // Create Checkout Session
                // Note: In real app, you need success_url and cancel_url routes
                $domain = config('app.url', 'http://localhost:3000'); // Frontend URL

                $session = \Stripe\Checkout\Session::create([
                    'payment_method_types' => ['card'],
                    'line_items' => [[
                        'price_data' => [
                            'currency' => 'sar',
                            'product_data' => [
                                'name' => 'Order Payment',
                            ],
                            'unit_amount' => $amount * 100, // Amount in cents/halalas
                        ],
                        'quantity' => 1,
                    ]],
                    'mode' => 'payment',
                    'success_url' => $domain . '/order-confirmation/{CHECKOUT_SESSION_ID}?success=true',
                    'cancel_url' => $domain . '/checkout?canceled=true',
                ]);

                return [
                    'success' => true,
                    'transaction_id' => $session->id,
                    'status' => 'pending', // Pending until webhook or redirect confirmation
                    'redirect_url' => $session->url,
                    'message' => 'Redirecting to payment...'
                ];
            } catch (\Exception $e) {
                // If Stripe fails, log it and maybe fallback or error
                \Illuminate\Support\Facades\Log::error('Stripe Error: ' . $e->getMessage());
                // Fallthrough to simulation if strictly needed, or throw
                throw $e;
            }
        }

        // Fallback / Simulation (Test Mode without Library)
        return [
            'success' => true,
            'transaction_id' => 'sim_' . Str::random(24),
            'status' => 'paid',
            'message' => 'Simulated Payment (Stripe library missing or key not set)'
        ];
    }
}
