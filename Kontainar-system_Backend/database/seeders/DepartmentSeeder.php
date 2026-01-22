<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Department;
use App\Models\StoreType;

class DepartmentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get store types
        $electronics = StoreType::where('code', 'electronics')->first();
        $fashion = StoreType::where('code', 'fashion')->first();
        $groceries = StoreType::where('code', 'groceries')->first();

        // Electronics departments
        if ($electronics) {
            $this->createDepartments($electronics->id, [
                [
                    'name' => 'هواتف ذكية',
                    'name_en' => 'Smartphones',
                    'code' => 'smartphones',
                    'type' => 'main',
                    'enabled' => true,
                    'sort_order' => 1,
                ],
                [
                    'name' => 'أجهزة كمبيوتر',
                    'name_en' => 'Computers',
                    'code' => 'computers',
                    'type' => 'main',
                    'enabled' => true,
                    'sort_order' => 2,
                ],
                [
                    'name' => 'أجهزة منزلية',
                    'name_en' => 'Home Appliances',
                    'code' => 'home-appliances',
                    'type' => 'main',
                    'enabled' => true,
                    'sort_order' => 3,
                ],
                [
                    'name' => 'إكسسوارات',
                    'name_en' => 'Accessories',
                    'code' => 'accessories',
                    'type' => 'main',
                    'enabled' => true,
                    'sort_order' => 4,
                ],
            ]);
        }

        // Fashion departments
        if ($fashion) {
            $this->createDepartments($fashion->id, [
                [
                    'name' => 'ملابس رجالية',
                    'name_en' => 'Men\'s Clothing',
                    'code' => 'mens-clothing',
                    'type' => 'main',
                    'enabled' => true,
                    'sort_order' => 1,
                ],
                [
                    'name' => 'ملابس نسائية',
                    'name_en' => 'Women\'s Clothing',
                    'code' => 'womens-clothing',
                    'type' => 'main',
                    'enabled' => true,
                    'sort_order' => 2,
                ],
                [
                    'name' => 'أحذية',
                    'name_en' => 'Shoes',
                    'code' => 'shoes',
                    'type' => 'main',
                    'enabled' => true,
                    'sort_order' => 3,
                ],
            ]);
        }

        // Groceries departments
        if ($groceries) {
            $this->createDepartments($groceries->id, [
                [
                    'name' => 'فواكه وخضروات',
                    'name_en' => 'Fruits & Vegetables',
                    'code' => 'fruits-vegetables',
                    'type' => 'main',
                    'enabled' => true,
                    'sort_order' => 1,
                ],
                [
                    'name' => 'منتجات الألبان',
                    'name_en' => 'Dairy Products',
                    'code' => 'dairy',
                    'type' => 'main',
                    'enabled' => true,
                    'sort_order' => 2,
                ],
                [
                    'name' => 'مشروبات',
                    'name_en' => 'Beverages',
                    'code' => 'beverages',
                    'type' => 'main',
                    'enabled' => true,
                    'sort_order' => 3,
                ],
            ]);
        }
    }

    private function createDepartments(int $storeTypeId, array $departments): void
    {
        foreach ($departments as $department) {
            Department::firstOrCreate(
                ['code' => $department['code']],
                array_merge($department, ['store_type_id' => $storeTypeId])
            );
        }
    }
}
