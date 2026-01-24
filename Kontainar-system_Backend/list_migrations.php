<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;

$migrations = DB::table('migrations')->pluck('migration')->toArray();
file_put_contents('migrations_list.json', json_encode($migrations, JSON_PRETTY_PRINT));
echo "Migrations list saved to migrations_list.json\n";
