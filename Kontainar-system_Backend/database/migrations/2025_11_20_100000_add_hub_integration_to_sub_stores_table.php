<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('sub_stores', function (Blueprint $table) {
            $table->string('hub_trader_id')->unique()->nullable()->after('id');
            $table->index('hub_trader_id');
        });
    }

    public function down(): void
    {
        Schema::table('sub_stores', function (Blueprint $table) {
            $table->dropIndex(['hub_trader_id']);
            $table->dropColumn('hub_trader_id');
        });
    }
};
