<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$store = App\Models\SubStore::first();
$product = App\Models\Product::first();

echo json_encode([
    'store' => $store,
    'product' => $product
], JSON_PRETTY_PRINT);
