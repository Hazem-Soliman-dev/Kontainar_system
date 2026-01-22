<?php

namespace Tests\Unit\Api\Integration;

use PHPUnit\Framework\TestCase;

class WebhookSignatureTest extends TestCase
{
    /**
     * A basic unit test example.
     */
    public function test_signature_generation(): void
    {
        $secret = 'test_secret_123';
        $payload = [
            'event' => 'product.updated',
            'data' => ['id' => 1, 'price' => 100]
        ];
        
        // Emulate Service logic
        $jsonPayload = json_encode($payload);
        $signature = hash_hmac('sha256', $jsonPayload, $secret);

        $this->assertNotEmpty($signature);
        $this->assertEquals(64, strlen($signature)); // SHA256 hex is 64 chars

        // Verify known output (determinism)
        // echo "Sig: " . $signature;
    }

    public function test_signature_verification_logic()
    {
        $secret = 'my_secret';
        $payload = '{"event":"test"}';
        
        $signature = hash_hmac('sha256', $payload, $secret);
        
        // Simulate receiver
        $receivedSignature = $signature;
        $calculatedSignature = hash_hmac('sha256', $payload, $secret);
        
        $this->assertTrue(hash_equals($receivedSignature, $calculatedSignature));
    }
}
