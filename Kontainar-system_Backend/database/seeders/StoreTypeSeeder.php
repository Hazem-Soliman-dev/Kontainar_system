<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\StoreType;

class StoreTypeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $storeTypes = [
            [
                'name' => 'إلكترونيات',
                'name_en' => 'Electronics',
                'code' => 'electronics',
                'description' => 'متجر للأجهزة الإلكترونية والتقنية',
                'description_en' => 'Store for electronic devices and technology',
                'enabled' => true,
                'sort_order' => 1,
            ],
            [
                'name' => 'أزياء',
                'name_en' => 'Fashion',
                'code' => 'fashion',
                'description' => 'متجر للملابس والأزياء',
                'description_en' => 'Clothing and fashion store',
                'enabled' => true,
                'sort_order' => 2,
            ],
            [
                'name' => 'مواد غذائية',
                'name_en' => 'Groceries',
                'code' => 'groceries',
                'description' => 'متجر للمواد الغذائية والبقالة',
                'description_en' => 'Grocery and food store',
                'enabled' => true,
                'sort_order' => 3,
            ],
            [
                'name' => 'أثاث منزلي',
                'name_en' => 'Home & Furniture',
                'code' => 'home-furniture',
                'description' => 'متجر للأثاث والديكور المنزلي',
                'description_en' => 'Home furniture and decor store',
                'enabled' => true,
                'sort_order' => 4,
            ],
            [
                'name' => 'صحة وجمال',
                'name_en' => 'Health & Beauty',
                'code' => 'health-beauty',
                'description' => 'متجر لمستحضرات التجميل والعناية الصحية',
                'description_en' => 'Health and beauty products store',
                'enabled' => true,
                'sort_order' => 5,
            ],
        ];

        foreach ($storeTypes as $storeType) {
            StoreType::firstOrCreate(
                ['code' => $storeType['code']],
                $storeType
            );
        }
    }
}
