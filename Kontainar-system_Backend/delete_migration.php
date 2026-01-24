<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;

$deleted = DB::table('migrations')->where('migration', '2025_12_11_081859_create_supplier_products_table')->delete();
echo "Deleted $deleted migration record(s)\n";
