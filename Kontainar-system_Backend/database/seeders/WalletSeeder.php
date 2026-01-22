<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Wallet;
use App\Models\User;

class WalletSeeder extends Seeder
{
    /**
     * Demo Hub User IDs - Must match SubStoreSeeder
     */
    const DEMO_TRADER_HUB_ID_1 = 'demo-trader-001';
    const DEMO_TRADER_HUB_ID_2 = 'demo-trader-002';

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create wallets for demo traders with initial balance
        $traders = [
            [
                'hub_user_id' => self::DEMO_TRADER_HUB_ID_1,
                'type' => 'trader',
                'currency' => 'SAR',
                'balance' => 500000, // 5000 SAR in minor units (halalas)
                'pending_balance' => 0,
                'status' => 'active',
                'metadata' => ['demo' => true, 'store' => 'hadoola-store'],
            ],
            [
                'hub_user_id' => self::DEMO_TRADER_HUB_ID_2,
                'type' => 'trader',
                'currency' => 'SAR',
                'balance' => 250000, // 2500 SAR in minor units
                'pending_balance' => 0,
                'status' => 'active',
                'metadata' => ['demo' => true, 'store' => 'alnoor-store'],
            ],
        ];

        foreach ($traders as $trader) {
            Wallet::firstOrCreate(
                [
                    'hub_user_id' => $trader['hub_user_id'],
                    'currency' => $trader['currency'],
                ],
                $trader
            );
        }

        // Create wallets for system users (if they have hub_user_id)
        $users = User::whereNotNull('hub_user_id')->get();
        foreach ($users as $user) {
            Wallet::firstOrCreate(
                [
                    'hub_user_id' => $user->hub_user_id,
                    'currency' => 'SAR',
                ],
                [
                    'user_id' => $user->id,
                    'type' => $user->role === 'supplier' ? 'supplier' : 'trader',
                    'balance' => 0,
                    'pending_balance' => 0,
                    'status' => 'active',
                ]
            );
        }
    }
}
