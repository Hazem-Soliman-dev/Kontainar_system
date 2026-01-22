<?php

namespace App\Services\Payment;

use Illuminate\Support\Str;

class TabbyPaymentStrategy implements PaymentGatewayInterface
{
    public function charge($amount, array $data = [])
    {
        // Integration logic with Tabby API would go here
        // Usually involves creating a checkout session and redirecting user

        return [
            'success' => true,
            'transaction_id' => 'tabby_' . Str::random(20),
            'status' => 'pending', // BNPL usually requires redirect, so initial status is pending
            'redirect_url' => 'https://checkout.tabby.ai/Session...',
            'message' => 'Redirecting to Tabby'
        ];
    }
}
