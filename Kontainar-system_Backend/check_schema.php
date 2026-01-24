<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;

$columns = DB::select('DESC suppliers');
file_put_contents('schema_dump.json', json_encode($columns, JSON_PRETTY_PRINT));
echo "Schema dumped to schema_dump.json\n";
