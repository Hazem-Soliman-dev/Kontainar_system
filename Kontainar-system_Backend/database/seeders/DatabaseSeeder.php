<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            // Core users
            UserSeeder::class,

            // Store structure
            StoreTypeSeeder::class,
            BrandSeeder::class,
            DepartmentSeeder::class,

            // Sub-stores for traders
            SubStoreSeeder::class,

            // Products
            ProductSeeder::class,

            // Wallets with initial balances
            WalletSeeder::class,
        ]);
    }
}
