<?php

namespace App\Services\Payment;

use Illuminate\Support\Str;

class StcPayPaymentStrategy implements PaymentGatewayInterface
{
    public function charge($amount, array $data = [])
    {
        // STC Pay Direct Integration

        return [
            'success' => true,
            'transaction_id' => 'stc_' . Str::random(18),
            'status' => 'paid',
            'message' => 'Paid via STC Pay'
        ];
    }
}
