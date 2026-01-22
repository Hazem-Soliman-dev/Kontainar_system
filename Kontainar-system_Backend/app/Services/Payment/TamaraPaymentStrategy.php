<?php

namespace App\Services\Payment;

use Illuminate\Support\Str;

class TamaraPaymentStrategy implements PaymentGatewayInterface
{
    public function charge($amount, array $data = [])
    {
        // Integration logic with Tamara API

        return [
            'success' => true,
            'transaction_id' => 'tamara_' . Str::random(20),
            'status' => 'pending',
            'redirect_url' => 'https://checkout.tamara.co/checkout/...',
            'message' => 'Redirecting to Tamara'
        ];
    }
}
