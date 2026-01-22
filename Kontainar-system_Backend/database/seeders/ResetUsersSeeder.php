<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema; // 1. إضافة الـ Schema Facade

class ResetUsersSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * This seeder deletes all existing users and creates new super admin and admin accounts.
     */
    public function run(): void
    {
        // 2. تعطيل فحص العلاقات مؤقتاً (عشان يسمح بمسح اليوزرز المرتبطين ببيانات تانية)
        Schema::disableForeignKeyConstraints();

        // تنظيف الجداول
        // مسح التوكنز القديمة عشان نمنع مشاكل الدخول
        DB::table('personal_access_tokens')->truncate();

        // مسح كل المستخدمين
        User::truncate();

        // 3. إعادة تفعيل فحص العلاقات (مهم جداً للحفاظ على سلامة البيانات بعد كدة)
        Schema::enableForeignKeyConstraints();

        // Create Super Admin account
        User::create([
            'name' => 'Super Admin',
            'email' => 'superadmin@kontainar.com',
            'password' => Hash::make('suPer@dmin9971'), // الباسوورد المعقدة
            'role' => 'super_admin',
            'email_verified_at' => now(),
        ]);

        // Create Admin account
        User::create([
            'name' => 'Admin',
            'email' => 'admin@kontainar.com',
            'password' => Hash::make('admin123'),
            'role' => 'admin',
            'email_verified_at' => now(),
        ]);

        // طباعة بيانات الدخول في التيرمينال
        $this->command->info('All users deleted and new accounts created:');
        $this->command->info('------------------------------------------------');
        $this->command->info('Super Admin: superadmin@kontainar.com / suPer@dmin9971');
        $this->command->info('Admin:       admin@kontainar.com      / admin123');
        $this->command->info('------------------------------------------------');
    }
}
