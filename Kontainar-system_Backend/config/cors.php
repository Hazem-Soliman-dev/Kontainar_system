<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    */

    'paths' => ['api/*', 'sanctum/csrf-cookie', 'login', 'logout', 'register'],

    'allowed_methods' => ['*'],

    /*
    |--------------------------------------------------------------------------
    | Allowed Origins
    |--------------------------------------------------------------------------
    | هنا جمعنا كل الدومينات المسموح لها تكلم الباك اند
    | سواء كانت دومينات السيرفر الحقيقي أو روابط جهازك المحلي
    */
    'allowed_origins' => [
        // 1. روابط جهازك (Local Development)
        'http://localhost:5173',      // React/Vite (Localhost)
        'http://127.0.0.1:5173',      // React/Vite (IP)
        'http://localhost:3000',      // Hub (Next.js)
        'http://127.0.0.1:3000',      // Hub (Next.js IP)
        'http://localhost:8000',      // Laravel Server
        'http://127.0.0.1:8000',      // Laravel Server IP

        // 2. روابط السيرفر (Production)
        'https://kontainar.com',
        'https://www.kontainar.com',
        'https://api.kontainar.com',
        'http://kontainar.com',       // في حالة عدم وجود SSL مؤقتاً
    ],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'], // اسمح بكل الهيدرز عشان تريح دماغك

    'exposed_headers' => [],

    'max_age' => 0,

    /*
    |--------------------------------------------------------------------------
    | Supports Credentials
    |--------------------------------------------------------------------------
    | خليناها true عشان تسجيل الدخول والكوكيز يشتغلوا
    | (مهم جداً للوحة التحكم والمتجر)
    */
    'supports_credentials' => true,

];
