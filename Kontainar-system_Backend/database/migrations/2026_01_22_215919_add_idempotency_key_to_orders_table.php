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
        Schema::table('orders', function (Blueprint $table) {
            // Add idempotency key column for duplicate order prevention
            $table->string('idempotency_key', 128)->nullable()->after('notes');
            
            // Unique index scoped to sub_store_id to prevent duplicates per tenant
            $table->unique(['sub_store_id', 'idempotency_key'], 'orders_idempotency_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropUnique('orders_idempotency_unique');
            $table->dropColumn('idempotency_key');
        });
    }
};
