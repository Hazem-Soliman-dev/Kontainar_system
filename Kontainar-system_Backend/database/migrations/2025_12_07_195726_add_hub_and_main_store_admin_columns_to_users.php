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
        Schema::table('users', function (Blueprint $table) {
            // Add hub_user_id if it doesn't exist
            if (!Schema::hasColumn('users', 'hub_user_id')) {
                $table->string('hub_user_id')->nullable()->unique()->after('id');
            }
            
            // Add is_main_store_admin if it doesn't exist
            if (!Schema::hasColumn('users', 'is_main_store_admin')) {
                $table->boolean('is_main_store_admin')->default(false)->after('role');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (Schema::hasColumn('users', 'hub_user_id')) {
                $table->dropColumn('hub_user_id');
            }
            if (Schema::hasColumn('users', 'is_main_store_admin')) {
                $table->dropColumn('is_main_store_admin');
            }
        });
    }
};
