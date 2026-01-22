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
        Schema::create('stocktakes', function (Blueprint $table) {
            $table->id();

            // Stocktake Information
            $table->string('stocktake_number')->unique();
            $table->json('title')->nullable(); // {en: '', ar: ''}
            $table->enum('status', ['planned', 'in_progress', 'completed', 'cancelled'])->default('planned');
            $table->enum('priority', ['low', 'medium', 'high'])->default('medium');

            // Warehouse
            $table->foreignId('warehouse_id')->constrained('warehouses')->onDelete('cascade');

            // Stocktake Details
            $table->json('description')->nullable();
            $table->json('notes')->nullable();

            // Dates
            $table->date('planned_date')->nullable();
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();

            // User Information
            $table->foreignId('created_by')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('conducted_by')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('approved_by')->nullable()->constrained('users')->onDelete('set null');

            // Statistics
            $table->integer('total_items')->default(0);
            $table->integer('counted_items')->default(0);
            $table->integer('discrepancies')->default(0);
            $table->decimal('total_value', 10, 2)->default(0);

            // Items
            $table->json('items')->nullable(); // Array of stocktake items

            $table->timestamps();
            $table->softDeletes();

            // Indexes
            $table->index('stocktake_number');
            $table->index('status');
            $table->index('warehouse_id');
            $table->index('created_by');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('stocktakes');
    }
};
