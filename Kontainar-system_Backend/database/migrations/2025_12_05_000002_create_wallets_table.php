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
        Schema::create('wallets', function (Blueprint $table) {
            $table->id();
            
            // Owner - can be linked to user or hub_user_id
            $table->unsignedBigInteger('user_id')->nullable();
            $table->string('hub_user_id')->nullable();
            
            // Wallet type: trader or supplier
            $table->enum('type', ['trader', 'supplier'])->default('trader');
            
            // Currency (ISO 4217 code)
            $table->string('currency', 3)->default('SAR');
            
            // Balance stored in minor units (cents/halalas)
            // For SAR, 1.00 SAR = 100 halalas
            $table->bigInteger('balance')->default(0);
            
            // Pending balance (for pending transactions)
            $table->bigInteger('pending_balance')->default(0);
            
            // Wallet status
            $table->enum('status', ['active', 'frozen', 'closed'])->default('active');
            
            // Metadata
            $table->json('metadata')->nullable();
            
            $table->timestamps();
            
            // Indexes
            $table->index('user_id');
            $table->index('hub_user_id');
            $table->index('type');
            $table->index('currency');
            $table->index('status');
            
            // Ensure one wallet per user per currency
            $table->unique(['hub_user_id', 'currency']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('wallets');
    }
};
