<?php

namespace App\Services\Payment;

interface PaymentGatewayInterface
{
    /**
     * Charge the user
     *
     * @param float $amount
     * @param array $data (token, currency, etc)
     * @return array (transaction_id, status, response)
     */
    public function charge($amount, array $data = []);
}
