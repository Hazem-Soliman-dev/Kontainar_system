<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Artisan;

Route::get('/', function () {
    return view('welcome');
});

// Dummy login route to prevent "Route [login] not defined" error
// This route is only used by the Authenticate middleware for web routes
// API routes will use the exception handler in bootstrap/app.php
Route::get('/login', function () {
    return response()->json([
        'message' => 'Please use the API authentication endpoints',
    ], 401);
})->name('login');
