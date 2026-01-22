<?php

namespace Database\Seeders;

use App\Models\Supplier;
use App\Models\SupplierProduct;
use App\Models\Brand;
use Illuminate\Database\Seeder;

class SupplierSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get or create a default brand
        $defaultBrand = Brand::first();

        // Supplier 1: Electronics Wholesale
        $supplier1 = Supplier::create([
            'name' => 'أحمد الخالد',
            'email' => 'ahmed@electronics-wholesale.com',
            'phone' => '+966501234567',
            'company_name' => 'مؤسسة الإلكترونيات بالجملة',
            'business_type' => 'wholesale',
            'status' => 'active',
            'address' => 'شارع الملك فهد، الرياض',
            'city' => 'الرياض',
            'country' => 'SA',
        ]);

        // Products for Supplier 1
        SupplierProduct::create([
            'supplier_id' => $supplier1->id,
            'name' => ['ar' => 'لابتوب HP ProBook', 'en' => 'HP ProBook Laptop'],
            'sku' => 'SUP1-HP-001',
            'description' => ['ar' => 'لابتوب HP ProBook للأعمال', 'en' => 'HP ProBook Business Laptop'],
            'supplier_price' => 2500.00,
            'suggested_retail_price' => 3200.00,
            'cost' => 2200.00,
            'stock' => 50,
            'min_order_quantity' => 5,
            'category' => 'إلكترونيات',
            'unit' => 'piece',
            'brand_id' => $defaultBrand?->id,
            'status' => 'active',
        ]);

        SupplierProduct::create([
            'supplier_id' => $supplier1->id,
            'name' => ['ar' => 'شاشة Dell 27 بوصة', 'en' => 'Dell 27" Monitor'],
            'sku' => 'SUP1-DELL-002',
            'description' => ['ar' => 'شاشة Dell عالية الدقة', 'en' => 'Dell High Resolution Monitor'],
            'supplier_price' => 800.00,
            'suggested_retail_price' => 1100.00,
            'cost' => 700.00,
            'stock' => 100,
            'min_order_quantity' => 3,
            'category' => 'إلكترونيات',
            'unit' => 'piece',
            'brand_id' => $defaultBrand?->id,
            'status' => 'active',
        ]);

        SupplierProduct::create([
            'supplier_id' => $supplier1->id,
            'name' => ['ar' => 'سماعات Sony WH-1000XM5', 'en' => 'Sony WH-1000XM5 Headphones'],
            'sku' => 'SUP1-SONY-003',
            'description' => ['ar' => 'سماعات لاسلكية مع إلغاء الضوضاء', 'en' => 'Wireless Noise Cancelling Headphones'],
            'supplier_price' => 350.00,
            'suggested_retail_price' => 450.00,
            'cost' => 300.00,
            'stock' => 200,
            'min_order_quantity' => 10,
            'category' => 'إلكترونيات',
            'unit' => 'piece',
            'brand_id' => $defaultBrand?->id,
            'status' => 'active',
        ]);

        // Supplier 2: Home Appliances
        $supplier2 = Supplier::create([
            'name' => 'محمد السعيد',
            'email' => 'mohammed@homeappliances.com',
            'phone' => '+966509876543',
            'company_name' => 'مؤسسة الأجهزة المنزلية',
            'business_type' => 'wholesale',
            'status' => 'active',
            'address' => 'الحي الصناعي، جدة',
            'city' => 'جدة',
            'country' => 'SA',
        ]);

        SupplierProduct::create([
            'supplier_id' => $supplier2->id,
            'name' => ['ar' => 'ثلاجة سامسونج 500 لتر', 'en' => 'Samsung 500L Refrigerator'],
            'sku' => 'SUP2-SAM-001',
            'description' => ['ar' => 'ثلاجة سامسونج ذكية', 'en' => 'Samsung Smart Refrigerator'],
            'supplier_price' => 3500.00,
            'suggested_retail_price' => 4500.00,
            'cost' => 3000.00,
            'stock' => 25,
            'min_order_quantity' => 2,
            'category' => 'أجهزة منزلية',
            'unit' => 'piece',
            'brand_id' => $defaultBrand?->id,
            'status' => 'active',
        ]);

        SupplierProduct::create([
            'supplier_id' => $supplier2->id,
            'name' => ['ar' => 'غسالة LG 10 كيلو', 'en' => 'LG 10kg Washing Machine'],
            'sku' => 'SUP2-LG-002',
            'description' => ['ar' => 'غسالة أوتوماتيكية', 'en' => 'Automatic Washing Machine'],
            'supplier_price' => 1800.00,
            'suggested_retail_price' => 2400.00,
            'cost' => 1500.00,
            'stock' => 40,
            'min_order_quantity' => 3,
            'category' => 'أجهزة منزلية',
            'unit' => 'piece',
            'brand_id' => $defaultBrand?->id,
            'status' => 'active',
        ]);

        // Supplier 3: Fashion & Accessories
        $supplier3 = Supplier::create([
            'name' => 'فاطمة الزهراء',
            'email' => 'fatima@fashion-hub.com',
            'phone' => '+966502468135',
            'company_name' => 'مركز الأزياء العربية',
            'business_type' => 'wholesale',
            'status' => 'active',
            'address' => 'سوق العليا، الرياض',
            'city' => 'الرياض',
            'country' => 'SA',
        ]);

        SupplierProduct::create([
            'supplier_id' => $supplier3->id,
            'name' => ['ar' => 'حقيبة جلد طبيعي', 'en' => 'Genuine Leather Bag'],
            'sku' => 'SUP3-BAG-001',
            'description' => ['ar' => 'حقيبة يد جلد طبيعي فاخرة', 'en' => 'Premium Genuine Leather Handbag'],
            'supplier_price' => 250.00,
            'suggested_retail_price' => 400.00,
            'cost' => 180.00,
            'stock' => 150,
            'min_order_quantity' => 10,
            'category' => 'إكسسوارات',
            'unit' => 'piece',
            'brand_id' => $defaultBrand?->id,
            'status' => 'active',
        ]);

        SupplierProduct::create([
            'supplier_id' => $supplier3->id,
            'name' => ['ar' => 'ساعة يد كلاسيكية', 'en' => 'Classic Wristwatch'],
            'sku' => 'SUP3-WATCH-002',
            'description' => ['ar' => 'ساعة يد أنيقة للرجال', 'en' => 'Elegant Men\'s Wristwatch'],
            'supplier_price' => 180.00,
            'suggested_retail_price' => 280.00,
            'cost' => 120.00,
            'stock' => 200,
            'min_order_quantity' => 15,
            'category' => 'إكسسوارات',
            'unit' => 'piece',
            'brand_id' => $defaultBrand?->id,
            'status' => 'active',
        ]);

        $this->command->info('✅ Created 3 suppliers with 7 products total');
    }
}
