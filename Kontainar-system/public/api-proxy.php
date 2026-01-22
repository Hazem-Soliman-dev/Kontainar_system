<?php

/**
 * API Proxy Script - Smart Path Detection
 */

// قائمة بأسماء المجلدات المحتملة للباك اند
$possibleFolderNames = [
    'api.kontainar.com',          // اسم السيرفر
    'Kontainar-system_Backend',   // الاسم المحلي الشائع
    'backend',                    // اسم بديل
    'laravel-app'                 // اسم بديل
];

$BACKEND_PATH = null;

// البحث عن المسار الصحيح
foreach ($possibleFolderNames as $folder) {
    // جرب ترجع خطوة لورا (المسار المعتاد)
    $path = __DIR__ . '/../' . $folder . '/public';

    if (file_exists($path . '/index.php')) {
        $BACKEND_PATH = $path;
        break;
    }
}

// لو ملقاش المسار، طلع رسالة واضحة
if (!$BACKEND_PATH) {
    http_response_code(500);
    echo json_encode([
        'error' => 'Backend Path Not Found',
        'message' => 'Please check directory names next to httpdocs',
        'current_dir' => __DIR__
    ]);
    exit;
}

// تشغيل لارافيل
define('BACKEND_PATH', $BACKEND_PATH);
$requestUri = $_SERVER['REQUEST_URI'];
$queryString = $_SERVER['QUERY_STRING'] ?? '';
$apiPath = preg_replace('#^/api/#', '', parse_url($requestUri, PHP_URL_PATH));
$laravelIndex = BACKEND_PATH . '/index.php';

$_SERVER['SCRIPT_NAME'] = '/index.php';
$_SERVER['SCRIPT_FILENAME'] = $laravelIndex;
$_SERVER['PHP_SELF'] = '/index.php';
$_SERVER['REQUEST_URI'] = '/api/' . $apiPath . ($queryString ? '?' . $queryString : '');

chdir(BACKEND_PATH);
require $laravelIndex;
