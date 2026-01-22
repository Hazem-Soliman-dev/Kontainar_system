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
            $table->string('domain')->nullable()->unique()->after('code');
            $table->string('db_name')->nullable()->after('domain');
            $table->string('db_host')->nullable()->after('db_name');
            $table->string('db_username')->nullable()->after('db_host');
            $table->text('db_password')->nullable()->after('db_username'); // Will be encrypted
            $table->string('api_token')->nullable()->unique()->after('db_password');
            $table->string('webhook_secret')->nullable()->after('api_token');
            $table->string('webhook_url')->nullable()->after('webhook_secret');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('sub_stores', function (Blueprint $table) {
            $table->dropColumn([
                'domain',
                'db_name',
                'db_host',
                'db_username',
                'db_password',
                'api_token',
                'webhook_secret',
                'webhook_url'
            ]);
        });
    }
};
