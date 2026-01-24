<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\PublishedProduct;
use App\Models\Product;
use App\Models\SubStore;

$storeId = 1;
$productId = 1;

// Ensure product and store exist
$product = Product::find($productId);
$store = SubStore::find($storeId);

if (!$product || !$store) {
    echo "❌ Product or Store not found.\n";
    exit(1);
}

// Publish
$published = PublishedProduct::updateOrCreate(
    [
        'product_id' => $productId,
        'sub_store_id' => $storeId
    ],
    [
        'main_store_price' => 5000,
        'status' => 'published',
        'published_at' => now()
    ]
);

echo "✅ Product Published: ID " . $published->id . "\n";
