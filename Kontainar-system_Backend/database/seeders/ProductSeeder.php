<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Product;
use App\Models\StoreType;
use App\Models\Department;
use App\Models\Brand;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get references
        $electronics = StoreType::where('code', 'electronics')->first();
        $smartphones = Department::where('code', 'smartphones')->first();
        $computers = Department::where('code', 'computers')->first();
        $accessories = Department::where('code', 'accessories')->first();
        
        $samsung = Brand::where('name_en', 'Samsung')->first();
        $apple = Brand::where('name_en', 'Apple')->first();
        $sony = Brand::where('name_en', 'Sony')->first();

        if (!$electronics || !$smartphones) {
            return; // Dependencies not seeded
        }

        $products = [
            // Smartphones
            [
                'name' => ['ar' => 'سامسونج جالاكسي S24 ألترا', 'en' => 'Samsung Galaxy S24 Ultra'],
                'sku' => 'SAM-S24-ULTRA-256',
                'barcode' => '8806095337014',
                'description' => ['ar' => 'أحدث هاتف ذكي من سامسونج مع كاميرا 200 ميجابكسل', 'en' => 'Latest Samsung smartphone with 200MP camera'],
                'short_description' => ['ar' => 'هاتف رائد بمواصفات استثنائية', 'en' => 'Flagship phone with exceptional specs'],
                'store_type_id' => $electronics?->id,
                'main_category_id' => $smartphones?->id,
                'brand_id' => $samsung?->id,
                'model' => 'SM-S928B',
                'cost' => 4000.00,
                'wholesale_price' => 4500.00,
                'store_cost_price' => 4200.00,
                'branch_price' => 5299.00,
                'compare_price' => 5999.00,
                'stock' => 50,
                'min_stock' => 10,
                'main_image' => 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800',
                'enabled' => true,
                'featured' => true,
                'status' => 'active',
            ],
            [
                'name' => ['ar' => 'آيفون 15 برو ماكس', 'en' => 'iPhone 15 Pro Max'],
                'sku' => 'APL-IP15-PROMAX-256',
                'barcode' => '194253122234',
                'description' => ['ar' => 'هاتف آيفون الأحدث بشريحة A17 Pro', 'en' => 'Latest iPhone with A17 Pro chip'],
                'short_description' => ['ar' => 'أقوى آيفون على الإطلاق', 'en' => 'Most powerful iPhone ever'],
                'store_type_id' => $electronics?->id,
                'main_category_id' => $smartphones?->id,
                'brand_id' => $apple?->id,
                'model' => 'A3106',
                'cost' => 4500.00,
                'wholesale_price' => 5000.00,
                'store_cost_price' => 4800.00,
                'branch_price' => 5799.00,
                'compare_price' => 6299.00,
                'stock' => 30,
                'min_stock' => 5,
                'main_image' => 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800',
                'enabled' => true,
                'featured' => true,
                'status' => 'active',
            ],
            // Computers
            [
                'name' => ['ar' => 'ماك بوك برو 16 إنش', 'en' => 'MacBook Pro 16-inch'],
                'sku' => 'APL-MBP16-M3-512',
                'barcode' => '194253401018',
                'description' => ['ar' => 'لابتوب احترافي بشريحة M3 Pro', 'en' => 'Professional laptop with M3 Pro chip'],
                'short_description' => ['ar' => 'قوة استثنائية للمحترفين', 'en' => 'Exceptional power for professionals'],
                'store_type_id' => $electronics?->id,
                'main_category_id' => $computers?->id,
                'brand_id' => $apple?->id,
                'model' => 'MRW33LL/A',
                'cost' => 8000.00,
                'wholesale_price' => 9000.00,
                'store_cost_price' => 8500.00,
                'branch_price' => 10999.00,
                'compare_price' => 12499.00,
                'stock' => 15,
                'min_stock' => 3,
                'main_image' => 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800',
                'enabled' => true,
                'featured' => true,
                'status' => 'active',
            ],
            // Accessories
            [
                'name' => ['ar' => 'سماعات سوني WH-1000XM5', 'en' => 'Sony WH-1000XM5 Headphones'],
                'sku' => 'SONY-WH1000XM5-BLK',
                'barcode' => '4548736132618',
                'description' => ['ar' => 'سماعات لاسلكية مع إلغاء الضوضاء', 'en' => 'Wireless headphones with noise cancellation'],
                'short_description' => ['ar' => 'أفضل سماعات في فئتها', 'en' => 'Best-in-class headphones'],
                'store_type_id' => $electronics?->id,
                'main_category_id' => $accessories?->id,
                'brand_id' => $sony?->id,
                'model' => 'WH-1000XM5',
                'cost' => 1200.00,
                'wholesale_price' => 1400.00,
                'store_cost_price' => 1300.00,
                'branch_price' => 1699.00,
                'compare_price' => 1899.00,
                'stock' => 100,
                'min_stock' => 20,
                'main_image' => 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=800',
                'enabled' => true,
                'featured' => false,
                'status' => 'active',
            ],
            [
                'name' => ['ar' => 'ساعة أبل ألترا 2', 'en' => 'Apple Watch Ultra 2'],
                'sku' => 'APL-WATCH-ULTRA2',
                'barcode' => '194253464556',
                'description' => ['ar' => 'ساعة ذكية للمغامرين والرياضيين', 'en' => 'Smart watch for adventurers and athletes'],
                'short_description' => ['ar' => 'الساعة الأقوى من أبل', 'en' => 'The most powerful Apple Watch'],
                'store_type_id' => $electronics?->id,
                'main_category_id' => $accessories?->id,
                'brand_id' => $apple?->id,
                'model' => 'MRET3LL/A',
                'cost' => 2800.00,
                'wholesale_price' => 3200.00,
                'store_cost_price' => 3000.00,
                'branch_price' => 3699.00,
                'compare_price' => 3999.00,
                'stock' => 25,
                'min_stock' => 5,
                'main_image' => 'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=800',
                'enabled' => true,
                'featured' => true,
                'status' => 'active',
            ],
            [
                'name' => ['ar' => 'شاحن سامسونج 45 واط', 'en' => 'Samsung 45W Charger'],
                'sku' => 'SAM-CHRG-45W',
                'barcode' => '8806094579383',
                'description' => ['ar' => 'شاحن سريع 45 واط من سامسونج', 'en' => 'Samsung 45W fast charger'],
                'short_description' => ['ar' => 'شحن فائق السرعة', 'en' => 'Super fast charging'],
                'store_type_id' => $electronics?->id,
                'main_category_id' => $accessories?->id,
                'brand_id' => $samsung?->id,
                'model' => 'EP-T4510',
                'cost' => 80.00,
                'wholesale_price' => 100.00,
                'store_cost_price' => 90.00,
                'branch_price' => 149.00,
                'compare_price' => 179.00,
                'stock' => 200,
                'min_stock' => 50,
                'main_image' => 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800',
                'enabled' => true,
                'featured' => false,
                'status' => 'active',
            ],
        ];

        foreach ($products as $productData) {
            $product = Product::firstOrCreate(
                ['sku' => $productData['sku']],
                $productData
            );
        }

        // Publish products to demo stores
        $subStores = \App\Models\SubStore::all();
        $allProducts = Product::all();

        foreach ($subStores as $store) {
            foreach ($allProducts as $product) {
                // Check if already published
                $exists = \App\Models\PublishedProduct::where('sub_store_id', $store->id)
                    ->where('product_id', $product->id)
                    ->exists();

                if (!$exists) {
                    \App\Models\PublishedProduct::create([
                        'sub_store_id' => $store->id,
                        'product_id' => $product->id,
                        'main_store_price' => $product->branch_price ?? $product->wholesale_price ?? $product->cost ?? 0,
                        'status' => 'published', // Must match enum: published, unpublished, pending
                        'published_at' => now(),
                    ]);
                }
            }
        }
    }
}
