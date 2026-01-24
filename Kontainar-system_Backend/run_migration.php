<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\Artisan;

try {
    $exitCode = Artisan::call('migrate', [
        '--path' => 'database/migrations/2025_12_11_081859_create_supplier_products_table.php',
        '--force' => true
    ]);
    echo "Exit Code: $exitCode\n";
    echo Artisan::output();
} catch (\Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
}
