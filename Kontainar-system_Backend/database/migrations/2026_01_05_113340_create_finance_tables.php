<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Account Types Table (Asset, Liability, Equity, Revenue, Expense)
        Schema::create('account_types', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // Arabic name
            $table->string('slug')->unique(); // asset, liability, etc.
            $table->string('code')->nullable(); // 1, 2, 3...
            $table->string('color')->nullable(); // UI color
            $table->timestamps();
        });

        // Seed default types
        DB::table('account_types')->insert([
            ['name' => 'الأصول', 'slug' => 'asset', 'code' => '1', 'color' => 'primary'],
            ['name' => 'الخصوم', 'slug' => 'liability', 'code' => '2', 'color' => 'error'],
            ['name' => 'حقوق الملكية', 'slug' => 'equity', 'code' => '3', 'color' => 'success'],
            ['name' => 'الإيرادات', 'slug' => 'revenue', 'code' => '4', 'color' => 'info'],
            ['name' => 'المصروفات', 'slug' => 'expense', 'code' => '5', 'color' => 'warning'],
        ]);

        // Accounts Table
        Schema::create('accounts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('parent_id')->nullable()->constrained('accounts')->onDelete('restrict');
            $table->foreignId('account_type_id')->nullable()->constrained('account_types'); // Can be null if inheriting from parent
            $table->string('code')->unique();
            $table->string('name');
            $table->text('description')->nullable();
            $table->decimal('balance', 15, 2)->default(0.00); // Cached balance
            $table->boolean('is_system')->default(false); // Cannot be deleted if true
            $table->enum('status', ['active', 'inactive'])->default('active');
            $table->integer('level')->default(1); // Hierarchy level
            $table->timestamps();
            $table->softDeletes();
            
            $table->index('parent_id');
            $table->index('code');
        });

        // Journals (Headers for entries)
        Schema::create('journals', function (Blueprint $table) {
            $table->id();
            $table->string('reference')->nullable()->unique(); // Manual ref or auto-generated
            $table->string('description')->nullable();
            $table->date('date');
            $table->decimal('total_amount', 15, 2);
            $table->enum('status', ['draft', 'posted', 'void'])->default('posted');
            $table->foreignId('created_by')->nullable()->constrained('users');
            $table->timestamps();
            $table->softDeletes();
        });

        // Journal Entries (Lines)
        Schema::create('journal_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('journal_id')->constrained('journals')->onDelete('cascade');
            $table->foreignId('account_id')->constrained('accounts')->onDelete('restrict');
            $table->decimal('debit', 15, 2)->default(0.00);
            $table->decimal('credit', 15, 2)->default(0.00);
            $table->string('description')->nullable(); // Line item description
            $table->timestamps();
            
            $table->index('journal_id');
            $table->index('account_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('journal_entries');
        Schema::dropIfExists('journals');
        Schema::dropIfExists('accounts');
        Schema::dropIfExists('account_types');
    }
};
