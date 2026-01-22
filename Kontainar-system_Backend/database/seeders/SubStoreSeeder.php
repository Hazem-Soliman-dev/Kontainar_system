<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\SubStore;

class SubStoreSeeder extends Seeder
{
    /**
     * Demo Hub User IDs - These should match Hub database
     * When a trader registers on Hub, their ID is used here for linking
     */
    const DEMO_TRADER_HUB_ID_1 = 'demo-trader-001';
    const DEMO_TRADER_HUB_ID_2 = 'demo-trader-002';

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $subStores = [
            [
                'name' => 'متجر هدولا',
                'name_en' => 'Hadoola Store',
                'code' => 'hadoola-store',
                'description' => 'متجر إلكتروني متخصص في الأجهزة الإلكترونية والتقنية',
                'description_en' => 'E-commerce store specializing in electronics and technology',
                'status' => 'active',
                'hub_trader_id' => self::DEMO_TRADER_HUB_ID_1,
                'assignment_status' => 'assigned',
                'assigned_at' => now(),
                'assignment_notes' => 'Demo store for testing',
                'settings' => [
                    'theme' => 'modern',
                    'currency' => 'SAR',
                    'language' => 'ar',
                ],
            ],
            [
                'name' => 'متجر النور',
                'name_en' => 'Al-Noor Store',
                'code' => 'alnoor-store',
                'description' => 'متجر متعدد الأقسام للمنتجات المنزلية والأزياء',
                'description_en' => 'Multi-department store for home products and fashion',
                'status' => 'active',
                'hub_trader_id' => self::DEMO_TRADER_HUB_ID_2,
                'assignment_status' => 'assigned',
                'assigned_at' => now(),
                'assignment_notes' => 'Demo store for testing',
                'settings' => [
                    'theme' => 'classic',
                    'currency' => 'SAR',
                    'language' => 'ar',
                ],
            ],
            [
                'name' => 'متجر السلام',
                'name_en' => 'Al-Salam Store',
                'code' => 'alsalam-store',
                'description' => 'متجر للمواد الغذائية والمستلزمات اليومية',
                'description_en' => 'Grocery store for food and daily essentials',
                'status' => 'pending',
                'hub_trader_id' => null,
                'assignment_status' => 'unassigned',
                'settings' => [
                    'theme' => 'minimal',
                    'currency' => 'SAR',
                    'language' => 'ar',
                ],
            ],
            [
                'name' => 'متجر الريادة',
                'name_en' => 'Al-Ryada Store',
                'code' => 'alryada-store',
                'description' => 'متجر للملابس والأزياء العصرية',
                'description_en' => 'Modern fashion and clothing store',
                'status' => 'pending',
                'hub_trader_id' => null,
                'assignment_status' => 'unassigned',
                'settings' => [
                    'theme' => 'elegant',
                    'currency' => 'SAR',
                    'language' => 'ar',
                ],
            ],
        ];

        foreach ($subStores as $subStore) {
            SubStore::firstOrCreate(
                ['code' => $subStore['code']],
                $subStore
            );
        }
    }
}
