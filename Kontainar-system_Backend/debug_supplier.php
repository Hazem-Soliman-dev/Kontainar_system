<?php

require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\User;
use App\Models\Supplier;

echo "--- DIAGNOSTIC REPORT ---\n";

// 1. Check Active Suppliers
$activeSuppliers = Supplier::active()->get();
echo "Active Suppliers Count: " . $activeSuppliers->count() . "\n";
foreach ($activeSuppliers as $s) {
    echo "  - ID: {$s->id}, Name: {$s->name}, Status: {$s->status}, Email: {$s->email}, HubID: {$s->hub_user_id}\n";
}

// 2. Check Users with role 'supplier'
$users = User::where('role', 'supplier')->get();
echo "\nUsers with role 'supplier': " . $users->count() . "\n";
foreach ($users as $u) {
    echo "  - ID: {$u->id}, Email: {$u->email}, HubID: {$u->hub_user_id}\n";
    
    // Check match
    $matchHub = Supplier::findByHubUserId($u->hub_user_id ?? '');
    $matchEmail = Supplier::where('email', $u->email)->first();
    
    echo "    -> Match by HubID: " . ($matchHub ? "YES (Supplier {$matchHub->id})" : "NO") . "\n";
    echo "    -> Match by Email: " . ($matchEmail ? "YES (Supplier {$matchEmail->id})" : "NO") . "\n";
}

// 3. Test getSupplier logic simulation
echo "\n--- SIMULATION ---\n";
foreach ($users as $u) {
    echo "User {$u->email}: ";
    if ($u->hub_user_id && Supplier::findByHubUserId($u->hub_user_id)) {
        echo "Found by HubID\n";
    } elseif (Supplier::where('email', $u->email)->first()) {
        echo "Found by Email\n";
    } elseif ($u->role === 'supplier') {
        $first = Supplier::active()->first();
        if ($first) {
            echo "Found by Fallback (First Active: {$first->id})\n";
        } else {
            echo "FAILED (No active suppliers found)\n";
        }
    } else {
        echo "FAILED (Role mismatch)\n";
    }
}
