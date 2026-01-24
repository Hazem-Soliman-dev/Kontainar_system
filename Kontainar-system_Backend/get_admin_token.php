<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$user = App\Models\User::first();
if ($user) {
    $token = $user->createToken('test-token')->plainTextToken;
    file_put_contents('token.json', json_encode(['token' => $token]));
    echo "TOKEN_GENERATED";
}
