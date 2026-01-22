<?php

namespace App\Services\Payment;

use Illuminate\Support\Str;

class CodPaymentStrategy implements PaymentGatewayInterface
{
    public function charge($amount, array $data = [])
    {
        return [
            'success' => true,
            'transaction_id' => 'COD-' . Str::upper(Str::random(10)),
            'status' => 'pending',
            'message' => 'Cash on Delivery selected'
        ];
    }
}
