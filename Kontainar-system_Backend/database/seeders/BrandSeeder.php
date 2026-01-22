<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Brand;

class BrandSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $brands = [
            ['name' => 'سامسونج', 'name_en' => 'Samsung', 'enabled' => true, 'sort_order' => 1],
            ['name' => 'آبل', 'name_en' => 'Apple', 'enabled' => true, 'sort_order' => 2],
            ['name' => 'سوني', 'name_en' => 'Sony', 'enabled' => true, 'sort_order' => 3],
            ['name' => 'إل جي', 'name_en' => 'LG', 'enabled' => true, 'sort_order' => 4],
            ['name' => 'هواوي', 'name_en' => 'Huawei', 'enabled' => true, 'sort_order' => 5],
            ['name' => 'نايكي', 'name_en' => 'Nike', 'enabled' => true, 'sort_order' => 6],
            ['name' => 'أديداس', 'name_en' => 'Adidas', 'enabled' => true, 'sort_order' => 7],
            ['name' => 'زارا', 'name_en' => 'Zara', 'enabled' => true, 'sort_order' => 8],
            ['name' => 'إتش آند إم', 'name_en' => 'H&M', 'enabled' => true, 'sort_order' => 9],
            ['name' => 'ايكيا', 'name_en' => 'IKEA', 'enabled' => true, 'sort_order' => 10],
        ];

        foreach ($brands as $brand) {
            Brand::firstOrCreate(
                ['name_en' => $brand['name_en']],
                $brand
            );
        }
    }
}
