<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('published_products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained('products')->onDelete('cascade');
            $table->foreignId('sub_store_id')->constrained('sub_stores')->onDelete('cascade');
            $table->decimal('main_store_price', 10, 2); // السعر الذي حدده المتجر الرئيسي
            $table->enum('status', ['published', 'unpublished', 'pending'])->default('published');
            $table->dateTime('published_at');
            $table->dateTime('unpublished_at')->nullable();
            $table->json('settings')->nullable(); // Store-specific settings
            $table->timestamps();

            // Indexes
            $table->unique(['product_id', 'sub_store_id']);
            $table->index('sub_store_id');
            $table->index('status');
            $table->index('published_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('published_products');
    }
};
