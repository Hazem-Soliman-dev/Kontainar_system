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
        Schema::create('pages', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique(); // about, contact, faq, etc.
            $table->string('type'); // about, become-seller, become-supplier, blog, careers, contact, faq, policies, portfolio, pricing, upcoming-offers
            $table->json('title'); // {ar: '', en: ''}
            $table->json('content')->nullable(); // {ar: '', en: ''} - HTML content
            $table->json('meta_title')->nullable(); // {ar: '', en: ''}
            $table->json('meta_description')->nullable(); // {ar: '', en: ''}
            $table->json('meta_keywords')->nullable(); // {ar: '', en: ''}
            $table->boolean('published')->default(true);
            $table->integer('sort_order')->default(0);
            $table->json('settings')->nullable(); // Additional settings for each page type
            $table->timestamps();
            $table->softDeletes();

            $table->index(['type', 'published']);
            $table->index('slug');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pages');
    }
};
