<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;

$columns = DB::select('DESC supplier_orders');
file_put_contents('supplier_orders_schema.json', json_encode($columns, JSON_PRETTY_PRINT));
echo "Schema dumped to supplier_orders_schema.json\n";
