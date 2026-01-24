<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use App\Models\SubStore;
use Laravel\Sanctum\PersonalAccessToken;

$token = 'UsbAgSgh5TPOR1FDclXctwgXLgzxaJCg28aOkYUtcec25792'; // The secret part of 6|...
$accessToken = PersonalAccessToken::findToken($token);

if (!$accessToken) {
    echo "❌ Token not found\n";
    exit(1);
}

$user = $accessToken->tokenable;
echo "Found User: {$user->name} (ID: {$user->id}, Email: {$user->email})\n";

// Update hub_user_id
$user->hub_user_id = 'hub-admin-001';
$user->save();
echo "✅ Assigned hub_user_id: hub-admin-001\n";

// Link hadoola-store to this user
$store = SubStore::where('code', 'hadoola-store')->first();
if ($store) {
    $store->hub_trader_id = 'hub-admin-001';
    $store->assignment_status = 'assigned';
    $store->assigned_by = $user->id;
    $store->assigned_at = now();
    $store->save();
    echo "✅ Linked hadoola-store to this admin user\n";
} else {
    echo "⚠️ hadoola-store not found\n";
}
