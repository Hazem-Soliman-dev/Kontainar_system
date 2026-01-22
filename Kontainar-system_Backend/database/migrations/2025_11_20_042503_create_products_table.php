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
        Schema::create('products', function (Blueprint $table) {
            $table->id();

            // Basic Information
            $table->json('name'); // {en: '', ar: ''}
            $table->string('sku')->unique();
            $table->string('barcode')->nullable()->unique();
            $table->json('description')->nullable(); // {en: '', ar: ''}
            $table->json('short_description')->nullable(); // {en: '', ar: ''}

            // Categories & Brand
            $table->foreignId('store_type_id')->nullable()->constrained('store_types')->onDelete('set null');
            $table->foreignId('main_category_id')->nullable()->constrained('departments')->onDelete('set null');
            $table->foreignId('sub_category_id')->nullable()->constrained('departments')->onDelete('set null');
            $table->foreignId('brand_id')->nullable()->constrained('brands')->onDelete('set null');
            $table->string('model')->nullable();

            // Pricing
            $table->decimal('cost', 10, 2)->nullable(); // سعر التكلفة
            $table->decimal('wholesale_price', 10, 2)->nullable(); // سعر الجملة
            $table->boolean('wholesale_price_includes_tax')->default(false);
            $table->decimal('wholesale_tax_rate', 5, 2)->nullable();
            $table->decimal('store_cost_price', 10, 2)->nullable(); // سعر تكلفة المتجر
            $table->decimal('branch_price', 10, 2)->nullable(); // سعر بيع المتجر الفرعي
            $table->decimal('compare_price', 10, 2)->nullable();
            $table->decimal('discount', 10, 2)->nullable();
            $table->enum('discount_type', ['percentage', 'fixed'])->default('percentage');
            $table->date('discount_start_date')->nullable();
            $table->date('discount_end_date')->nullable();

            // Inventory
            $table->integer('stock')->default(0);
            $table->integer('min_stock')->default(0);
            $table->integer('max_stock')->nullable();
            $table->integer('main_store_stock')->default(0);
            $table->integer('suppliers_stock')->default(0);
            $table->decimal('weight', 8, 2)->nullable();
            $table->json('dimensions')->nullable(); // {length: '', width: '', height: ''}
            $table->string('unit')->default('piece');

            // Status & Visibility
            $table->boolean('enabled')->default(true);
            $table->enum('availability', ['available', 'unavailable'])->default('available');
            $table->enum('product_status', ['new', 'just_arrived', 'available', 'best_selling', 'most_requested'])->default('available');
            $table->enum('unavailable_reason', ['unavailable', '1-3_days', '1-7_days', '1-15_days', 'pre_order', 'disabled'])->nullable();
            $table->boolean('digital')->default(false);
            $table->boolean('downloadable')->default(false);
            $table->boolean('requires_shipping')->default(true);

            // SEO & Marketing
            $table->json('seo_title')->nullable(); // {en: '', ar: ''}
            $table->json('seo_description')->nullable(); // {en: '', ar: ''}
            $table->text('seo_keywords')->nullable();
            $table->text('meta_keywords')->nullable();
            $table->text('meta_tag_keywords')->nullable();
            $table->json('meta_tags')->nullable();
            $table->json('tags')->nullable();
            $table->json('keywords')->nullable();

            // Images & Media
            $table->longText('main_image')->nullable(); // base64 or URL (longText for large base64 strings)
            $table->json('images')->nullable(); // Array of image URLs
            $table->json('videos')->nullable(); // Array of video URLs
            $table->json('documents')->nullable();

            // Shipping & Delivery
            $table->string('shipping_class')->nullable();
            $table->decimal('shipping_weight', 8, 2)->nullable();
            $table->json('shipping_dimensions')->nullable(); // {length: '', width: '', height: ''}
            $table->boolean('free_shipping')->default(false);
            $table->decimal('shipping_cost', 10, 2)->nullable();

            // Tax & Compliance
            $table->string('tax_class')->nullable();
            $table->decimal('tax_rate', 5, 2)->nullable();
            $table->boolean('taxable')->default(true);

            // Advanced Settings
            $table->boolean('requires_approval')->default(false);
            $table->enum('approval_status', ['pending', 'approved', 'rejected'])->default('pending');
            $table->json('custom_fields')->nullable();
            $table->json('variants')->nullable();
            $table->json('attributes')->nullable();

            // Product Options & Specifications
            $table->json('product_options')->nullable(); // Array of option IDs
            $table->json('specifications')->nullable(); // Array of specifications

            // Offers & Promotions
            $table->json('special_offers')->nullable();
            $table->json('bundle_offers')->nullable();
            $table->json('cross_sell_products')->nullable();
            $table->json('up_sell_products')->nullable();

            // Rewards & Loyalty
            $table->integer('reward_points')->default(0);
            $table->boolean('loyalty_program')->default(false);
            $table->decimal('loyalty_multiplier', 3, 2)->default(1);

            // Warranty
            $table->text('warranty')->nullable();
            $table->string('warranty_period')->nullable();
            $table->string('warranty_type')->nullable();

            // Customer Categories
            $table->json('customer_categories')->nullable(); // {retail: {enabled: false, price: ''}, wholesale: {enabled: false, price: ''}}

            // Image Properties
            $table->json('image_properties')->nullable();

            // Status
            $table->enum('status', ['draft', 'active', 'inactive'])->default('active');

            $table->timestamps();
            $table->softDeletes();

            // Indexes
            $table->index('sku');
            $table->index('barcode');
            $table->index('store_type_id');
            $table->index('main_category_id');
            $table->index('brand_id');
            $table->index('status');
            $table->index('enabled');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
