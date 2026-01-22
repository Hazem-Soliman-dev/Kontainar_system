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
        Schema::create('wallet_transactions', function (Blueprint $table) {
            $table->id();
            $table->uuid('reference')->unique();
            
            // Wallet reference
            $table->unsignedBigInteger('wallet_id');
            $table->foreign('wallet_id')->references('id')->on('wallets')->onDelete('cascade');
            
            // Transaction type
            $table->enum('type', [
                'deposit',      // Money added to wallet
                'withdrawal',   // Money withdrawn from wallet
                'transfer_in',  // Received from another wallet
                'transfer_out', // Sent to another wallet
                'order_payment', // Payment for an order
                'order_refund',  // Refund for an order
                'commission',    // Commission charged
                'bonus',         // Bonus credited
                'adjustment',    // Manual adjustment by admin
            ]);
            
            // Amount in minor units (positive for credit, can be negative for debit)
            $table->bigInteger('amount');
            
            // Currency (denormalized for easy querying)
            $table->string('currency', 3);
            
            // Balance after this transaction
            $table->bigInteger('balance_after');
            
            // Transaction status
            $table->enum('status', ['pending', 'completed', 'failed', 'cancelled'])->default('pending');
            
            // Related entities
            $table->unsignedBigInteger('related_wallet_id')->nullable(); // For transfers
            $table->unsignedBigInteger('order_id')->nullable();           // For order payments
            
            // Description and metadata
            $table->string('description')->nullable();
            $table->json('metadata')->nullable();
            
            // Who initiated this transaction
            $table->unsignedBigInteger('initiated_by')->nullable();
            $table->enum('initiated_by_type', ['user', 'system', 'admin'])->default('system');
            
            $table->timestamps();
            
            // Indexes
            $table->index('wallet_id');
            $table->index('type');
            $table->index('status');
            $table->index('created_at');
            $table->index(['wallet_id', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('wallet_transactions');
    }
};
