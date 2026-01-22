<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Admin user (no hub_user_id - local admin only)
        User::firstOrCreate(
            ['email' => 'admin@kontainar.com'],
            [
                'name' => 'System Admin',
                'email' => 'admin@kontainar.com',
                'password' => Hash::make('password'),
                'role' => 'admin',
                'email_verified_at' => now(),
            ]
        );
    }
}
