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
        Schema::create('supplier_products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('supplier_id')->constrained()->onDelete('cascade');
            $table->json('name'); // ar/en
            $table->string('sku')->unique();
            $table->string('barcode')->nullable();
            $table->json('description')->nullable();
            $table->json('short_description')->nullable();
            $table->decimal('supplier_price', 10, 2);
            $table->decimal('suggested_retail_price', 10, 2)->nullable();
            $table->decimal('cost', 10, 2)->nullable();
            $table->integer('stock')->default(0);
            $table->integer('min_order_quantity')->default(1);
            $table->string('main_image')->nullable();
            $table->json('images')->nullable();
            $table->foreignId('brand_id')->nullable()->constrained()->nullOnDelete();
            $table->string('category')->nullable();
            $table->string('unit')->default('piece');
            $table->decimal('weight', 10, 2)->nullable();
            $table->json('dimensions')->nullable();
            $table->json('specifications')->nullable();
            $table->enum('status', ['active', 'draft', 'discontinued'])->default('draft');
            $table->timestamps();
            $table->softDeletes();
            
            $table->index('supplier_id');
            $table->index('status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('supplier_products');
    }
};
