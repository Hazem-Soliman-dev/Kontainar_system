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
        Schema::create('options', function (Blueprint $table) {
            $table->id();
            $table->json('name'); // Supports {en: "Color", ar: "اللون"}
            $table->string('code')->unique();
            $table->string('type')->default('select'); // select, color, radio, etc.
            $table->boolean('required')->default(false);
            $table->boolean('multi_select')->default(false);
            $table->string('status')->default('active'); // active, inactive
            $table->integer('position')->default(0);
            $table->json('values')->nullable(); // JSON array storing the option values
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('options');
    }
};
