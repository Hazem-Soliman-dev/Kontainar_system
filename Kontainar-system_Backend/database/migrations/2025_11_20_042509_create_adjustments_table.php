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
        Schema::create('adjustments', function (Blueprint $table) {
            $table->id();

            // Adjustment Information
            $table->string('adjustment_number')->unique();
            $table->json('title')->nullable(); // {en: '', ar: ''}
            $table->enum('type', ['increase', 'decrease', 'correction', 'damage', 'expired', 'theft'])->default('correction');
            $table->enum('status', ['pending', 'approved', 'rejected', 'completed'])->default('pending');
            $table->enum('priority', ['low', 'medium', 'high'])->default('medium');

            // Warehouse
            $table->foreignId('warehouse_id')->constrained('warehouses')->onDelete('cascade');

            // Adjustment Details
            $table->json('description')->nullable();
            $table->json('notes')->nullable();
            $table->json('reason')->nullable(); // {en: '', ar: ''}

            // Dates
            $table->timestamp('adjusted_at')->nullable();
            $table->date('adjustment_date')->nullable();

            // User Information
            $table->foreignId('created_by')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('approved_by')->nullable()->constrained('users')->onDelete('set null');

            // Items
            $table->json('items')->nullable(); // Array of adjustment items

            // Totals
            $table->integer('total_items')->default(0);
            $table->decimal('total_value', 10, 2)->default(0);

            $table->timestamps();
            $table->softDeletes();

            // Indexes
            $table->index('adjustment_number');
            $table->index('type');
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
        Schema::dropIfExists('adjustments');
    }
};
