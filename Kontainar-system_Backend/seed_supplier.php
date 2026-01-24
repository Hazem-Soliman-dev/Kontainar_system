<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use App\Models\Supplier;
use Illuminate\Support\Facades\Hash;

// 1. Create Supplier User
$user = User::firstOrCreate(
    ['email' => 'supplier@test.com'],
    [
        'name' => 'Test Supplier',
        'password' => Hash::make('password'),
        'role' => 'supplier',
        'hub_user_id' => 'hub-supp-001',
        'phone' => '1234567890',
    ]
);

// Ensure role is supplier if it existed but was different
if ($user->role !== 'supplier') {
    $user->role = 'supplier';
    $user->hub_user_id = 'hub-supp-001';
    $user->save();
}

// 2. Create Supplier Profile
try {
    $supplier = Supplier::firstOrCreate(
        ['email' => 'supplier@test.com'],
        [
            'hub_user_id' => 'hub-supp-001', // Link via SSO ID
            'status' => 'active',
            'company_name' => 'Test Supplier Co',
        ]
    );
} catch (\Exception $e) {
    echo "❌ Error creating supplier: " . $e->getMessage() . "\n";
    exit(1);
}

// Ensure active
if ($supplier->status !== 'active') {
    $supplier->status = 'active';
    $supplier->save();
}

// 3. Generate Token
$token = $user->createToken('test-supplier-token')->plainTextToken;
file_put_contents('supplier_token.json', json_encode(['token' => $token]));

echo "✅ Created Supplier User (ID: {$user->id}) & Profile (ID: {$supplier->id})\n";
echo "✅ Token saved to supplier_token.json\n";
