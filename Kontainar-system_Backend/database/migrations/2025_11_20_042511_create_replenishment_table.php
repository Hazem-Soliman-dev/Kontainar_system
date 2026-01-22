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
        Schema::create('replenishment', function (Blueprint $table) {
            $table->id();

            // Replenishment Information
            $table->string('replenishment_number')->unique();
            $table->json('title')->nullable(); // {en: '', ar: ''}
            $table->enum('status', ['planned', 'ordered', 'in_transit', 'received', 'completed', 'cancelled'])->default('planned');
            $table->enum('priority', ['low', 'medium', 'high', 'urgent'])->default('medium');

            // Source & Warehouse
            $table->string('source')->nullable(); // Supplier name or source
            $table->foreignId('warehouse_id')->constrained('warehouses')->onDelete('cascade');

            // Replenishment Details
            $table->json('description')->nullable();
            $table->json('notes')->nullable();

            // Dates
            $table->date('planned_date')->nullable();
            $table->date('order_date')->nullable();
            $table->date('expected_delivery_date')->nullable();
            $table->timestamp('received_at')->nullable();
            $table->timestamp('completed_at')->nullable();

            // User Information
            $table->foreignId('created_by')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('approved_by')->nullable()->constrained('users')->onDelete('set null');

            // Statistics
            $table->integer('total_items')->default(0);
            $table->decimal('total_cost', 10, 2)->default(0);

            // Items
            $table->json('items')->nullable(); // Array of replenishment items

            $table->timestamps();
            $table->softDeletes();

            // Indexes
            $table->index('replenishment_number');
            $table->index('status');
            $table->index('warehouse_id');
            $table->index('source');
            $table->index('created_by');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('replenishment');
    }
};
