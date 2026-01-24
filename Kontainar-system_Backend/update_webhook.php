<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\SubStore;

$store = SubStore::find(1);
if ($store) {
    // Assuming hadoola-store is running on localhost:3000
    // In e2e test, we will be running it on port 3000
    $store->webhook_url = 'http://localhost:3000/api/webhooks/catalog';
    $store->save();
    echo "✅ Webhook URL updated to: " . $store->webhook_url . "\n";
} else {
    echo "❌ Store not found.\n";
}
