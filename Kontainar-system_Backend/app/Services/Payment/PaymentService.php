<?php

namespace App\Services\Payment;

use Exception;

class PaymentService
{
    public function processPayment($method, $amount, array $data = [])
    {
        $gateway = $this->getGateway($method);
        return $gateway->charge($amount, $data);
    }

    protected function getGateway($method)
    {
        switch ($method) {
            case 'visa':
            case 'mastercard':
            case 'card':
                return new StripePaymentStrategy(); // Treating global cards via Stripe

            case 'mada':
                return new MadaPaymentStrategy();

            case 'apple_pay':
                return new ApplePayPaymentStrategy();

            case 'stc_pay':
                return new StcPayPaymentStrategy();

            case 'tabby':
                return new TabbyPaymentStrategy();

            case 'tamara':
                return new TamaraPaymentStrategy();

            case 'cod':
                return new CodPaymentStrategy();

            default:
                throw new Exception("Payment method [$method] not supported.");
        }
    }
}
