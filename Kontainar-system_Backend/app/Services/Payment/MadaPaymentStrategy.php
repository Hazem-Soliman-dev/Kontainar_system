<?php

namespace App\Services\Payment;

use Illuminate\Support\Str;

class MadaPaymentStrategy implements PaymentGatewayInterface
{
    public function charge($amount, array $data = [])
    {
        // Process Mada Card (Special handling for 3DS)

        return [
            'success' => true,
            'transaction_id' => 'mada_' . Str::random(20),
            'status' => 'paid',
            'message' => 'Mada transaction successful'
        ];
    }
}
