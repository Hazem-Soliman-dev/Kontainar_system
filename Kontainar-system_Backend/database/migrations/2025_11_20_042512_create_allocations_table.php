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
        Schema::create('allocations', function (Blueprint $table) {
            $table->id();

            // Allocation Information
            $table->string('allocation_number')->unique();
            $table->json('title')->nullable(); // {en: '', ar: ''}
            $table->enum('status', ['planned', 'allocated', 'shipped', 'received', 'completed', 'cancelled'])->default('planned');
            $table->enum('priority', ['low', 'medium', 'high'])->default('medium');

            // Warehouse & Sub-Store
            $table->foreignId('warehouse_id')->constrained('warehouses')->onDelete('cascade');
            $table->foreignId('sub_store_id')->constrained('sub_stores')->onDelete('cascade');

            // Allocation Details
            $table->json('description')->nullable();
            $table->json('notes')->nullable();

            // Dates
            $table->date('planned_date')->nullable();
            $table->timestamp('allocated_at')->nullable();
            $table->timestamp('shipped_at')->nullable();
            $table->timestamp('received_at')->nullable();
            $table->date('expected_delivery_date')->nullable();

            // User Information
            $table->foreignId('created_by')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('allocated_by')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('shipped_by')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('received_by')->nullable()->constrained('users')->onDelete('set null');

            // Statistics
            $table->integer('total_items')->default(0);
            $table->decimal('total_value', 10, 2)->default(0);

            // Items
            $table->json('items')->nullable(); // Array of allocation items

            $table->timestamps();
            $table->softDeletes();

            // Indexes
            $table->index('allocation_number');
            $table->index('status');
            $table->index('warehouse_id');
            $table->index('sub_store_id');
            $table->index('created_by');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('allocations');
    }
};
