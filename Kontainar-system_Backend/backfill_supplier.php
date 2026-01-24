<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Product;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Supplier;

// 1. Link Products to Supplier 1
$supplier = Supplier::find(1);
if ($supplier) {
    $updatedProducts = Product::whereNull('supplier_id')->update(['supplier_id' => $supplier->id]);
    echo "✅ Updated $updatedProducts product(s) with Supplier ID 1\n";
}

// 2. Link Orders and create OrderItems for existing orders
$orders = Order::all();
foreach ($orders as $order) {
    if (!$order->supplier_id && $supplier) {
        $order->supplier_id = $supplier->id;
        $order->save();
        echo "✅ Updated Order #{$order->id} with Supplier ID 1\n";
    }

    // Create order items if they don't exist
    if ($order->items()->count() === 0 && is_array($order->items)) {
        foreach ($order->items as $item) {
            OrderItem::create([
                'order_id' => $order->id,
                'supplier_id' => $order->supplier_id,
                'product_id' => $item['erp_product_id'] ?? null,
                'product_name' => $item['name'] ?? 'Product',
                'quantity' => $item['qty'] ?? 1,
                'price' => $item['price'] ?? 0,
                'total' => ($item['qty'] ?? 1) * ($item['price'] ?? 0),
            ]);
        }
        echo "✅ Created OrderItems for Order #{$order->id}\n";
    }
}
