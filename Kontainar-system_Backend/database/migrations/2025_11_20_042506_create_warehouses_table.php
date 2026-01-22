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
        Schema::create('warehouses', function (Blueprint $table) {
            $table->id();

            // Basic Information
            $table->json('name'); // {en: '', ar: ''}
            $table->string('code')->unique();
            $table->enum('type', ['main', 'secondary', 'industrial', 'specialized', 'temporary'])->default('main');
            $table->enum('status', ['active', 'inactive', 'maintenance'])->default('active');

            // Location
            $table->json('address')->nullable(); // {en: '', ar: ''}
            $table->string('city')->nullable();
            $table->string('region')->nullable();
            $table->string('country')->nullable();
            $table->decimal('latitude', 10, 8)->nullable();
            $table->decimal('longitude', 11, 8)->nullable();

            // Manager Information
            $table->string('manager')->nullable();
            $table->string('manager_email')->nullable();
            $table->string('manager_phone')->nullable();

            // Capacity
            $table->integer('capacity')->nullable(); // Total capacity
            $table->integer('used_capacity')->default(0);
            $table->integer('available_capacity')->nullable();

            // Environmental Conditions
            $table->string('temperature')->nullable(); // e.g., "20-25°C"
            $table->string('humidity')->nullable(); // e.g., "45-55%"
            $table->enum('security_level', ['low', 'medium', 'high', 'maximum'])->default('medium');

            // Operating Information
            $table->string('operating_hours')->nullable(); // e.g., "24/7", "9:00-17:00"
            $table->json('services')->nullable(); // Array of services
            $table->json('equipment')->nullable(); // Array of equipment

            // Additional Information
            $table->json('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->onDelete('set null');

            $table->timestamps();
            $table->softDeletes();

            // Indexes
            $table->index('code');
            $table->index('type');
            $table->index('status');
            $table->index('city');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('warehouses');
    }
};
