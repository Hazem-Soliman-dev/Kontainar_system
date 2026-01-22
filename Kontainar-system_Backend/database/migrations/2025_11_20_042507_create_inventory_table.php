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
        Schema::create('inventory', function (Blueprint $table) {
            $table->id();

            // Product & Warehouse
            $table->foreignId('product_id')->constrained('products')->onDelete('cascade');
            $table->foreignId('warehouse_id')->constrained('warehouses')->onDelete('cascade');

            // Quantity Information
            $table->integer('quantity')->default(0);
            $table->integer('min_quantity')->default(0);
            $table->integer('max_quantity')->nullable();

            // Pricing
            $table->decimal('cost', 10, 2)->nullable();
            $table->decimal('price', 10, 2)->nullable();

            // Location in Warehouse
            $table->string('location')->nullable(); // e.g., "Aisle A, Shelf 3"
            $table->string('barcode')->nullable();

            // Status
            $table->enum('status', ['available', 'low_stock', 'out_of_stock', 'reserved'])->default('available');

            // Additional Information
            $table->json('notes')->nullable();
            $table->timestamp('last_updated_at')->nullable();

            $table->timestamps();
            $table->softDeletes();

            // Indexes
            $table->index('product_id');
            $table->index('warehouse_id');
            $table->index('status');
            $table->index('barcode');
            $table->unique(['product_id', 'warehouse_id']); // One product per warehouse
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('inventory');
    }
};

