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
        Schema::table('products', function (Blueprint $table) {
            $table->foreignId('supplier_product_id')->nullable()->after('id')
                ->constrained('supplier_products')->nullOnDelete();
            $table->foreignId('imported_by')->nullable()->after('supplier_product_id')
                ->constrained('users')->nullOnDelete();
            $table->timestamp('imported_at')->nullable()->after('imported_by');
            
            $table->index('supplier_product_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('products', function (Blueprint $table) {
            $table->dropForeign(['supplier_product_id']);
            $table->dropForeign(['imported_by']);
            $table->dropColumn(['supplier_product_id', 'imported_by', 'imported_at']);
        });
    }
};
