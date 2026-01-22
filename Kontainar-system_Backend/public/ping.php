<?php
// Simple Health Check
header('Content-Type: application/json');
echo json_encode([
    'status' => 'ok',
    'message' => 'PHP is working correctly',
    'timestamp' => time(),
    'php_version' => PHP_VERSION,
    'server_software' => $_SERVER['SERVER_SOFTWARE'] ?? 'Unknown'
]);
