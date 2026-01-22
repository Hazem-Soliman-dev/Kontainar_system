<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Auth\AuthenticationException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        channels: __DIR__.'/../routes/channels.php',
        web: __DIR__ . '/../routes/web.php',
        api: __DIR__ . '/../routes/api.php',
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->append(\Illuminate\Http\Middleware\HandleCors::class);

        // Force JSON responses for all API routes
        $middleware->append(\App\Http\Middleware\ForceJsonResponse::class);

        // Register custom middleware aliases
        $middleware->alias([
            'role' => \App\Http\Middleware\EnsureUserHasRole::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Helper function to check if request is API
        $isApiRequest = function ($request) {
            $path = $request->path();
            $fullUrl = $request->fullUrl();

            return $request->is('api/*')
                || $request->expectsJson()
                || $request->wantsJson()
                || str_starts_with($path, 'api/')
                || str_contains($fullUrl, '/api/')
                || $request->header('Accept') === 'application/json'
                || str_contains($request->header('Accept', ''), 'application/json');
        };

        // Handle unauthenticated exceptions for API - return JSON instead of redirect
        $exceptions->render(function (AuthenticationException $e, $request) use ($isApiRequest) {
            if ($isApiRequest($request)) {
                \Illuminate\Support\Facades\Log::info('AuthenticationException for API route: ' . $request->path());
                return response()->json([
                    'success' => false,
                    'message' => 'غير مصرح لك بالوصول. يرجى تسجيل الدخول.',
                ], 401)
                    ->header('Content-Type', 'application/json')
                    ->header('Access-Control-Allow-Origin', '*')
                    ->header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
                    ->header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept');
            }
        });

        // Handle 404 errors for API routes - return JSON instead of HTML
        $exceptions->render(function (\Symfony\Component\HttpKernel\Exception\NotFoundHttpException $e, $request) use ($isApiRequest) {
            if ($isApiRequest($request)) {
                \Illuminate\Support\Facades\Log::info('NotFoundHttpException for API route: ' . $request->path());
                return response()->json([
                    'success' => false,
                    'message' => 'المسار المطلوب غير موجود',
                    'path' => $request->path(),
                    'url' => $request->fullUrl(),
                ], 404)
                    ->header('Content-Type', 'application/json');
            }
        });

        // Handle MethodNotAllowedHttpException
        $exceptions->render(function (\Symfony\Component\HttpKernel\Exception\MethodNotAllowedHttpException $e, $request) use ($isApiRequest) {
            if ($isApiRequest($request)) {
                \Illuminate\Support\Facades\Log::info('MethodNotAllowedHttpException for API route: ' . $request->path());
                return response()->json([
                    'success' => false,
                    'message' => 'طريقة الطلب غير مسموحة',
                    'path' => $request->path(),
                    'method' => $request->method(),
                ], 405)
                    ->header('Content-Type', 'application/json');
            }
        });

        // Handle ValidationException
        $exceptions->render(function (\Illuminate\Validation\ValidationException $e, $request) use ($isApiRequest) {
            if ($isApiRequest($request)) {
                \Illuminate\Support\Facades\Log::info('ValidationException for API route: ' . $request->path());
                return response()->json([
                    'success' => false,
                    'message' => 'خطأ في التحقق من البيانات',
                    'errors' => $e->errors(),
                ], 422)
                    ->header('Content-Type', 'application/json');
            }
        });

        // Handle all other exceptions for API routes - return JSON instead of HTML
        // This must be last to catch all remaining exceptions
        $exceptions->render(function (\Throwable $e, $request) use ($isApiRequest) {
            if ($isApiRequest($request)) {
                \Illuminate\Support\Facades\Log::error('Exception for API route: ' . $request->path());
                \Illuminate\Support\Facades\Log::error('Exception: ' . $e->getMessage());
                \Illuminate\Support\Facades\Log::error('File: ' . $e->getFile() . ' Line: ' . $e->getLine());
                \Illuminate\Support\Facades\Log::error('Trace: ' . $e->getTraceAsString());

                // Get status code from exception if available
                $status = 500;
                if ($e instanceof \Symfony\Component\HttpKernel\Exception\HttpException) {
                    $status = $e->getStatusCode();
                } elseif ($e instanceof \Illuminate\Http\Exceptions\HttpResponseException) {
                    $status = $e->getResponse()->getStatusCode();
                }

                return response()->json([
                    'success' => false,
                    'message' => $e->getMessage() ?: 'حدث خطأ في الخادم',
                    'error' => config('app.debug') ? [
                        'file' => $e->getFile(),
                        'line' => $e->getLine(),
                        'trace' => $e->getTraceAsString(),
                    ] : null,
                ], $status)
                    ->header('Content-Type', 'application/json');
            }

            // Return null to let Laravel handle it normally for non-API routes
            return null;
        });
    })->create();
