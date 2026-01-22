<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;

class ReviewTest extends TestCase
{
    // use RefreshDatabase; // Be careful with this on existing DB

    /** @test */
    public function guests_can_submit_reviews()
    {
        $product = Product::factory()->create(['status' => 'active']);

        $response = $this->postJson('/api/v1/shop/product-reviews', [
            'product_id' => $product->id,
            'rating' => 5,
            'comment' => 'Great product!',
            'name' => 'John Doe'
        ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('reviews', [
            'product_id' => $product->id,
            'status' => 'pending',
            'customer_name' => 'John Doe',
            'rating' => 5
        ]);
    }

    /** @test */
    public function authenticated_users_can_submit_reviews_with_association()
    {
        $user = User::factory()->create();
        $product = Product::factory()->create(['status' => 'active']);

        $response = $this->actingAs($user, 'sanctum')->postJson('/api/v1/shop/product-reviews', [
            'product_id' => $product->id,
            'rating' => 4,
            'comment' => 'Good product!',
            'user_id' => $user->id // Frontend sends this, or backend infers it
        ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('reviews', [
            'product_id' => $product->id,
            'user_id' => $user->id,
            'status' => 'pending',
            'rating' => 4
        ]);
    }

    /** @test */
    public function validation_errors_are_returned()
    {
        $response = $this->postJson('/api/v1/shop/product-reviews', []);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['product_id', 'rating']);
    }
}
