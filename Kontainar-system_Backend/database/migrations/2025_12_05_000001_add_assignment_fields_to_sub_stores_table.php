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
        Schema::table('sub_stores', function (Blueprint $table) {
            // Assignment status for tracking store assignment workflow
            $table->enum('assignment_status', ['unassigned', 'pending', 'assigned', 'revoked'])
                ->default('unassigned')
                ->after('status');
            
            // When the store was assigned to the trader
            $table->timestamp('assigned_at')->nullable()->after('assignment_status');
            
            // Admin who assigned the store
            $table->unsignedBigInteger('assigned_by')->nullable()->after('assigned_at');
            
            // Notes about assignment (for admin use)
            $table->text('assignment_notes')->nullable()->after('assigned_by');
            
            // Add index for assignment_status for efficient lookups
            $table->index('assignment_status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('sub_stores', function (Blueprint $table) {
            $table->dropIndex(['assignment_status']);
            $table->dropColumn([
                'assignment_status',
                'assigned_at',
                'assigned_by',
                'assignment_notes',
            ]);
        });
    }
};
