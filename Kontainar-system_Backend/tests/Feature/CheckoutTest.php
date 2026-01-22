<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Product;
use App\Models\Coupon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;

class CheckoutTest extends TestCase
{
    // use RefreshDatabase; // Commented out to avoid wiping existing DB if user is using it. But for tests it's standard.
    // Given the environment, I'll use a transaction trait or just be careful. 
    // Actually, without RefreshDatabase, tests are dirty. I'll include it but user might not have configured testing DB.
    // I will write it assuming standard setup.
    use RefreshDatabase;

    public function test_customer_can_checkout_successfully()
    {
        // 1. Create User
        $user = User::factory()->create();

        // 2. Create Product
        $product = Product::factory()->create([
            'price' => 100,
            'store_cost_price' => 100
        ]);

        // 3. Add to Cart (via API or direct model)
        // Let's use API to test that too
        $response = $this->actingAs($user)->postJson('/api/v1/cart', [
            'product_id' => $product->id,
            'quantity' => 2
        ]);
        $response->assertStatus(200);

        // 4. Checkout
        $checkoutData = [
            'shipping_address' => [
                'name' => 'Test User',
                'phone' => '0500000000',
                'address' => 'Test Street',
                'city' => 'Riyadh',
                'postal_code' => '12345'
            ],
            'payment_method' => 'cod', // Use COD for simplicity in test
            'shipping_method' => 'standard',
        ];

        $response = $this->actingAs($user)->postJson('/api/v1/checkout', $checkoutData);

        $response->assertStatus(201)
            ->assertJsonStructure(['message', 'order']);

        $this->assertDatabaseHas('orders', [
            'customer_id' => $user->id,
            'total_amount' => 245, // 200 + 15% VAT (30) + 15 Shipping (cod fee? no if Riyadh) 
            // Wait, logic in controller: standard shipping = 15?
            // "shippingCost = $validated['shipping_method'] === 'express' ? 30 : 15;"
            // Riyadh logic was in Frontend. Backend ignores city-based shipping cost for now in the viewed controller?
            // "shippingCost = $validated['shipping_method'] === 'express' ? 30 : 15;" -> Backend is hardcoded 15/30.
            // 200 * 1.15 = 230 + 15 = 245.
        ]);
    }

    public function test_coupon_validation()
    {
        $user = User::factory()->create();
        $coupon = Coupon::create([
            'code' => 'TEST10',
            'type' => 'fixed',
            'value' => 10,
            'is_active' => true
        ]);

        // Add item to cart so subtotal > 0
        $product = Product::factory()->create(['price' => 100]);
        $this->actingAs($user)->postJson('/api/v1/cart', ['product_id' => $product->id]);

        $response = $this->actingAs($user)->postJson('/api/v1/cart/validate-coupon', [
            'code' => 'TEST10'
        ]);

        $response->assertStatus(200)
            ->assertJson(['valid' => true, 'discount_amount' => 10]);
    }
}
