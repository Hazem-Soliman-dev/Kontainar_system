<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

/**
 * Force JSON response for API routes
 * Ensures all API routes return JSON even on errors
 */
class ForceJsonResponse
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        Log::info('=== ForceJsonResponse Middleware START ===');
        Log::info('Request Path: ' . $request->path());
        Log::info('Request Full URL: ' . $request->fullUrl());
        Log::info('Is API Route: ' . ($request->is('api/*') ? 'YES' : 'NO'));
        Log::info('Request Accept Header: ' . $request->header('Accept'));
        Log::info('Request Method: ' . $request->method());

        // Check if this is an API route - check multiple ways
        $path = $request->path();
        $fullUrl = $request->fullUrl();
        $isApiRoute = $request->is('api/*')
            || str_starts_with($path, 'api/')
            || str_contains($fullUrl, '/api/')
            || str_contains($fullUrl, '/v1/shop/')
            || str_contains($fullUrl, '/v1/')
            || $request->expectsJson()
            || $request->wantsJson()
            || str_contains($request->header('Accept', ''), 'application/json');

        // Force JSON response for all API routes
        if ($isApiRoute) {
            Log::info('This is an API route - forcing JSON response');
            $request->headers->set('Accept', 'application/json');
            $request->headers->set('X-Requested-With', 'XMLHttpRequest');
            // لا نضبط Content-Type للـ request لأنه قد يكون FormData (multipart/form-data)
            // المتصفح سيقوم بضبطه تلقائياً بناءً على نوع البيانات المرسلة

            // Handle CORS preflight (OPTIONS) requests
            if ($request->getMethod() === 'OPTIONS') {
                Log::info('Handling OPTIONS preflight request');
                return response()->json([], 200)
                    ->header('Access-Control-Allow-Origin', '*')
                    ->header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS')
                    ->header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept, X-Requested-With, X-CSRF-TOKEN')
                    ->header('Access-Control-Max-Age', '3600')
                    ->header('Content-Type', 'application/json');
            }
        }

        try {
            Log::info('Calling next middleware/controller...');
            $response = $next($request);
            Log::info('Response received, Status: ' . $response->getStatusCode());
            Log::info('Response Content-Type: ' . $response->headers->get('Content-Type'));

            // Ensure response is JSON for API routes
            if ($isApiRoute) {
                // Add CORS headers
                $response->headers->set('Access-Control-Allow-Origin', '*');
                $response->headers->set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
                $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept, X-Requested-With, X-CSRF-TOKEN');

                // Force Content-Type header
                $response->headers->set('Content-Type', 'application/json');
                $response->headers->set('X-Response-Type', 'JSON');
                Log::info('Forced Content-Type to application/json');

                // Get the actual content to check
                $content = $response->getContent();
                $contentType = $response->headers->get('Content-Type');

                // Check if response is HTML instead of JSON
                if (
                    str_starts_with(trim($content), '<') ||
                    str_contains(strtolower($contentType), 'text/html')
                ) {
                    Log::error('Response is HTML instead of JSON!');
                    Log::error('Content-Type: ' . $contentType);
                    Log::error('Content length: ' . strlen($content));
                    Log::error('Content preview (first 500 chars): ' . substr($content, 0, 500));

                    // Return JSON error instead of HTML
                    return response()->json([
                        'success' => false,
                        'message' => 'الخادم أرجع HTML بدلاً من JSON. يرجى التحقق من إعدادات السيرفر.',
                        'path' => $request->path(),
                        'method' => $request->method(),
                        'debug' => config('app.debug') ? [
                            'original_content_type' => $contentType,
                            'content_preview' => substr($content, 0, 200),
                            'response_status' => $response->getStatusCode(),
                        ] : null,
                    ], 500)
                        ->header('Content-Type', 'application/json; charset=utf-8')
                        ->header('X-Response-Source', 'ForceJsonResponse-Middleware-HTML-Detected');
                }

                // Ensure content is valid JSON if status is OK
                if ($response->getStatusCode() >= 200 && $response->getStatusCode() < 300) {
                    if (!empty($content) && !str_starts_with(trim($content), '{') && !str_starts_with(trim($content), '[')) {
                        Log::warning('Response content does not look like JSON');
                        Log::warning('Content preview: ' . substr($content, 0, 200));
                    }
                }

                Log::info('Response is JSON, OK');
            }

            Log::info('=== ForceJsonResponse Middleware SUCCESS ===');
            return $response;
        } catch (\Throwable $e) {
            Log::error('=== ForceJsonResponse Middleware ERROR ===');
            Log::error('Exception: ' . $e->getMessage());
            Log::error('File: ' . $e->getFile() . ' Line: ' . $e->getLine());
            Log::error('Trace: ' . $e->getTraceAsString());

            // Always return JSON for API routes, even on exceptions
            if ($isApiRoute) {
                return response()->json([
                    'success' => false,
                    'message' => $e->getMessage() ?: 'حدث خطأ في الخادم',
                    'error' => config('app.debug') ? [
                        'file' => $e->getFile(),
                        'line' => $e->getLine(),
                        'trace' => $e->getTraceAsString(),
                    ] : null,
                ], 500)
                    ->header('Content-Type', 'application/json; charset=utf-8')
                    ->header('X-Response-Source', 'ForceJsonResponse-Middleware-Exception');
            }

            throw $e;
        }
    }
}
