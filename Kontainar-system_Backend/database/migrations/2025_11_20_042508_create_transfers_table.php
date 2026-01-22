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
        Schema::create('transfers', function (Blueprint $table) {
            $table->id();

            // Transfer Information
            $table->string('transfer_number')->unique();
            $table->json('title')->nullable(); // {en: '', ar: ''}
            $table->enum('status', ['pending', 'in_transit', 'completed', 'cancelled'])->default('pending');
            $table->enum('priority', ['low', 'medium', 'high', 'urgent'])->default('medium');

            // Warehouses
            $table->foreignId('from_warehouse_id')->constrained('warehouses')->onDelete('cascade');
            $table->foreignId('to_warehouse_id')->constrained('warehouses')->onDelete('cascade');

            // Transfer Details
            $table->json('description')->nullable();
            $table->json('notes')->nullable();

            // Dates
            $table->timestamp('requested_at')->nullable();
            $table->timestamp('shipped_at')->nullable();
            $table->timestamp('received_at')->nullable();
            $table->date('expected_delivery_date')->nullable();

            // User Information
            $table->foreignId('created_by')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('approved_by')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('shipped_by')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('received_by')->nullable()->constrained('users')->onDelete('set null');

            // Additional Information
            $table->string('shipping_method')->nullable();
            $table->string('tracking_number')->nullable();
            $table->json('items')->nullable(); // Array of transfer items

            $table->timestamps();
            $table->softDeletes();

            // Indexes
            $table->index('transfer_number');
            $table->index('status');
            $table->index('from_warehouse_id');
            $table->index('to_warehouse_id');
            $table->index('created_by');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('transfers');
    }
};
