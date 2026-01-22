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
        Schema::create('departments', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('name_en')->nullable();
            $table->string('code')->unique();
            $table->enum('type', ['main', 'sub'])->default('main');
            $table->foreignId('parent_id')->nullable()->constrained('departments')->onDelete('cascade');
            $table->foreignId('store_type_id')->nullable()->constrained('store_types')->onDelete('set null');
            $table->text('description')->nullable();
            $table->text('description_en')->nullable();
            $table->string('image')->nullable(); // base64 or URL
            $table->text('meta_keywords')->nullable();
            $table->text('seo_keywords')->nullable();
            $table->boolean('enabled')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
            $table->softDeletes();

            // Indexes
            $table->index('type');
            $table->index('parent_id');
            $table->index('store_type_id');
            $table->index('enabled');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('departments');
    }
};
