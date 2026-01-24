<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\SsoController;
use App\Http\Controllers\Api\WalletController;
use App\Http\Controllers\Api\System\ProductController;
use App\Http\Controllers\Api\System\DepartmentController;
use App\Http\Controllers\Api\System\OptionController;
use App\Http\Controllers\Api\System\SpecificationController;
use App\Http\Controllers\Api\System\ReviewController;
use App\Http\Controllers\Api\System\BrandController;
use App\Http\Controllers\Api\System\StoreTypeController;
use App\Http\Controllers\Api\System\WarehouseController;
use App\Http\Controllers\Api\System\InventoryController;
use App\Http\Controllers\Api\System\TransferController;
use App\Http\Controllers\Api\System\AdjustmentController;
use App\Http\Controllers\Api\System\StocktakeController;
use App\Http\Controllers\Api\System\ReplenishmentController;
use App\Http\Controllers\Api\System\AllocationController;
use App\Http\Controllers\Api\System\DashboardController as SystemDashboardController;
use App\Http\Controllers\Api\System\OrderController as SystemOrderController;
use App\Http\Controllers\Api\System\StoreAssignmentController;
use App\Http\Controllers\Api\MainStore\SubStoreController;
use App\Http\Controllers\Api\MainStore\PublishedProductController;
use App\Http\Controllers\Api\MainStore\OrderController as MainStoreOrderController;
use App\Http\Controllers\Api\SubStore\ProductController as SubStoreProductController;
use App\Http\Controllers\Api\SubStore\OrderController as SubStoreOrderController;
// Supplier Controllers
use App\Http\Controllers\Api\Supplier\ProductController as SupplierProductController;
use App\Http\Controllers\Api\Supplier\OrderController as SupplierOrderController;
use App\Http\Controllers\Api\MainStore\SupplierProductController as MainStoreSupplierProductController;
// Customer Controllers
use App\Http\Controllers\Api\Customer\CartController;
use App\Http\Controllers\Api\Customer\CheckoutController;
use App\Http\Controllers\Api\Customer\CustomerOrderController;
use App\Http\Controllers\Api\Customer\WishlistController;
use App\Http\Controllers\Api\Customer\AddressController;
use App\Http\Controllers\Api\Customer\CustomerController;
// Dashboard Controller
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\System\Finance\AccountController;
use App\Http\Controllers\Api\System\Finance\JournalController;
use App\Http\Controllers\Api\System\Finance\ReportController;
use App\Http\Controllers\Api\System\SettingsController;
use App\Http\Controllers\Api\System\ShippingController;
use Illuminate\Support\Facades\Artisan;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Public routes
Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/register', [AuthController::class, 'register']);

// SSO routes (public - token contains authentication)
Route::post('/auth/sso', [SsoController::class, 'verify']);

// Google OAuth routes
Route::get('/auth/google/redirect', [AuthController::class, 'redirectToGoogle']);
Route::get('/auth/google/callback', [AuthController::class, 'handleGoogleCallback']);

// Temporary Fix Route
// ROBUST FIX ROUTE (Accessible via /api/fix-link)
Route::get('/fix-link', function () {
    $log = [];

    // 1. Clear Cache (Essential if route:cache was run)
    try {
        Artisan::call('optimize:clear');
        $log[] = 'Cache Cleared: ' . Artisan::output();
    } catch (\Exception $e) {
        $log[] = 'Cache Clear Failed: ' . $e->getMessage();
    }

    // 2. Remove Old Link (Fixes "Link already exists" error)
    $linkPath = public_path('storage');
    if (file_exists($linkPath)) {
        // If it's a link, unlink it. If directory, try rmdir or rename (safer to rename)
        if (is_link($linkPath)) {
            unlink($linkPath);
            $log[] = 'Old Symlink Deleted.';
        } else {
            rename($linkPath, $linkPath . '_old_' . time());
            $log[] = 'Conflict: "storage" was a directory. Renamed to backup.';
        }
    } else {
        $log[] = 'No existing "storage" link found (Clean slate).';
    }

    // 3. Create New Link
    try {
        Artisan::call('storage:link');
        $log[] = 'New Link Created: ' . Artisan::output();
    } catch (\Exception $e) {
        $log[] = 'Link Creation Failed: ' . $e->getMessage();
    }

    return response()->json([
        'success' => true,
        'log' => $log,
        'check_url' => asset('storage/test.txt') // Just to check URL generation
    ]);
});

// DIAGNOSTIC ROUTE (Accessible via /api/check-images)
Route::get('/check-images', function () {
    // Force HTML response
    header('Content-Type: text/html');

    echo "<h2>Server Diagnostic - Image Check (API Route)</h2>";

    // 1. Identify where we are
    $currentDir = public_path();
    echo "<b>Public Path:</b> " . $currentDir . "<br>";
    echo "<b>Host:</b> " . $_SERVER['HTTP_HOST'] . "<br>";
    echo "<b>Protocol:</b> " . (request()->secure() ? "HTTPS" : "HTTP") . "<br>";

    // 2. Define expected paths
    $uploadsPath = public_path('uploads/departments');
    $storagePath = public_path('storage/departments');

    // 3. Check Uploads Folder (New Method)
    echo "<h3>Checking 'uploads/departments' (New Strategy)</h3>";
    if (file_exists($uploadsPath)) {
        echo "✅ Directory exists: $uploadsPath<br>";
        $files = scandir($uploadsPath);
        $files = array_diff($files, array('.', '..'));

        if (count($files) > 0) {
            echo "Found " . count($files) . " files:<br><ul>";
            foreach ($files as $file) {
                // Determine web path relative to root
                $webPath = request()->root() . '/uploads/departments/' . $file;

                echo "<li>";
                echo "File: <b>$file</b><br>";
                echo "<a href='$webPath' target='_blank'>Click to Open</a><br>";
                echo "<img src='$webPath' style='height:50px; border:1px solid red; margin:5px'>";
                echo "</li>";
            }
            echo "</ul>";
        } else {
            echo "⚠️ Directory is empty.<br>";
        }
    } else {
        echo "❌ Directory NOT FOUND: $uploadsPath<br>";
    }

    // 4. Check Storage Folder (Old Method)
    echo "<h3>Checking 'storage/departments' (Old Strategy)</h3>";
    if (file_exists($storagePath)) {
        echo "✅ Directory exists: $storagePath<br>";
        $files = scandir($storagePath);
        $files = array_diff($files, array('.', '..'));

        if (count($files) > 0) {
            echo "Found " . count($files) . " files:<br><ul>";
            foreach ($files as $file) {
                $webPath = request()->root() . '/storage/departments/' . $file;
                echo "<li>";
                echo "<a href='$webPath' target='_blank'>$file</a><br>";
                echo "</li>";
            }
            echo "</ul>";
        } else {
            echo "⚠️ Directory is empty.<br>";
        }
    } else {
        echo "❌ Directory NOT FOUND: $storagePath<br>";
    }

    echo "<hr><p>End of Diagnostic</p>";
    exit; // Stop further execution
});

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth routes
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/user', [AuthController::class, 'user']);

    // Wallet Routes (All authenticated users)
    Route::prefix('wallet')->group(function () {
        Route::get('/', [WalletController::class, 'index']);
        Route::get('/currencies', [WalletController::class, 'currencies']);
        Route::get('/{currency}', [WalletController::class, 'show']);
        Route::get('/{currency}/transactions', [WalletController::class, 'transactions']);
        Route::post('/withdraw', [WalletController::class, 'withdraw']);
        Route::post('/transfer', [WalletController::class, 'transfer']);
    });

    // Wallet Admin Routes (Admin only - for deposits)
    Route::prefix('v1/system/wallet')->middleware('role:admin')->group(function () {
        Route::post('/deposit', [WalletController::class, 'deposit']);
    });

    // System Platform Routes (Admin and Super Admin only)
    Route::prefix('v1/system')->middleware('role:admin,super_admin')->group(function () {
        // Dashboard
        Route::get('dashboard/statistics', [SystemDashboardController::class, 'statistics']);

        // Products
        Route::get('products/statistics', [ProductController::class, 'statistics']);
        Route::apiResource('products', ProductController::class);
        Route::get('products/search', [ProductController::class, 'search']);
        Route::get('products/export', [ProductController::class, 'export']);
        Route::post('products/import', [ProductController::class, 'import']);

        // Orders
        Route::get('orders/statistics', [SystemOrderController::class, 'statistics']);
        Route::get('orders', [SystemOrderController::class, 'index']);
        Route::get('orders/{id}', [SystemOrderController::class, 'show']);

        // Departments
        Route::get('departments/main', [DepartmentController::class, 'main']);
        Route::get('departments/sub', [DepartmentController::class, 'sub']);
        Route::get('departments/by-store-type/{storeTypeId}', [DepartmentController::class, 'byStoreType']);
        Route::apiResource('departments', DepartmentController::class);

        // Reviews
        Route::get('reviews/statistics', [\App\Http\Controllers\Api\System\ReviewController::class, 'statistics']);
        Route::get('reviews', [\App\Http\Controllers\Api\System\ReviewController::class, 'index']);
        Route::get('reviews/{id}', [\App\Http\Controllers\Api\System\ReviewController::class, 'show']);
        Route::put('reviews/{id}/status', [\App\Http\Controllers\Api\System\ReviewController::class, 'updateStatus']);
        Route::delete('reviews/{id}', [\App\Http\Controllers\Api\System\ReviewController::class, 'destroy']);
        Route::apiResource('reviews', ReviewController::class)->except(['store']);

        // Options
        Route::apiResource('options', OptionController::class);

        // Specifications
        Route::apiResource('specifications', SpecificationController::class);

        // Brands
        Route::apiResource('brands', BrandController::class);
        Route::get('brands/active', [BrandController::class, 'active']);
        Route::post('brands/{id}/logo', [BrandController::class, 'uploadLogo']);

        // Store Types
        Route::get('store-types/active', [StoreTypeController::class, 'active']);
        Route::apiResource('store-types', StoreTypeController::class);

        // Warehouses
        Route::apiResource('warehouses', WarehouseController::class);
        Route::get('warehouses/active', [WarehouseController::class, 'active']);

        // Inventory
        Route::apiResource('inventory', InventoryController::class);
        Route::get('inventory/warehouse/{warehouseId}', [InventoryController::class, 'getByWarehouse']);
        Route::get('inventory/product/{productId}', [InventoryController::class, 'getByProduct']);

        // CMS Pages Management
        Route::prefix('cms/pages')->group(function () {
            Route::get('/', [\App\Http\Controllers\Api\System\Cms\PageController::class, 'index']);
            Route::get('type/{type}', [\App\Http\Controllers\Api\System\Cms\PageController::class, 'getByType']);
            Route::put('type/{type}', [\App\Http\Controllers\Api\System\Cms\PageController::class, 'updateByType']);
            Route::post('type/{type}', [\App\Http\Controllers\Api\System\Cms\PageController::class, 'updateByType']);
            Route::get('{id}', [\App\Http\Controllers\Api\System\Cms\PageController::class, 'show']);
            Route::post('/', [\App\Http\Controllers\Api\System\Cms\PageController::class, 'store']);
            Route::put('{id}', [\App\Http\Controllers\Api\System\Cms\PageController::class, 'update']);
            Route::delete('{id}', [\App\Http\Controllers\Api\System\Cms\PageController::class, 'destroy']);
        });

        // Transfers
        Route::apiResource('transfers', TransferController::class);

        // Adjustments
        Route::apiResource('adjustments', AdjustmentController::class);

        // Stocktakes
        Route::apiResource('stocktakes', StocktakeController::class);

        // Replenishment
        Route::apiResource('replenishment', ReplenishmentController::class);

        // Allocations
        Route::apiResource('allocations', AllocationController::class);

        // Store Assignment (Admin)
        Route::prefix('store-assignments')->group(function () {
            Route::get('/', [StoreAssignmentController::class, 'index']);
            Route::get('/available', [StoreAssignmentController::class, 'available']);
            Route::get('/pending', [StoreAssignmentController::class, 'pending']);
            Route::post('/{store}/assign', [StoreAssignmentController::class, 'assign']);
            Route::post('/{store}/revoke', [StoreAssignmentController::class, 'revoke']);
            Route::post('/{store}/approve', [StoreAssignmentController::class, 'approve']);
            Route::post('/{store}/reject', [StoreAssignmentController::class, 'reject']);
        });

        // Finance & Accounting
        Route::prefix('finance')->group(function () {
            // Reports
            Route::get('reports/trial-balance', [ReportController::class, 'trialBalance']);
            Route::get('reports/balance-sheet', [ReportController::class, 'balanceSheet']);

            Route::get('accounts/tree', [AccountController::class, 'tree']);
            Route::get('accounts/types', [AccountController::class, 'types']);
            Route::post('accounts/import-csv', [AccountController::class, 'import']);
            Route::apiResource('accounts', AccountController::class);

            Route::post('journals', [JournalController::class, 'store']);
            Route::get('ledgers/{accountId}', [JournalController::class, 'getLedger']);
        });

        // System Settings
        Route::get('settings', [SettingsController::class, 'index']);
        Route::post('settings', [SettingsController::class, 'update']);

        // Shipping Companies
        Route::apiResource('shipping-companies', ShippingController::class);
    });

    // Supplier Dashboard Routes (Supplier role)
    Route::prefix('v1/suppliers')->middleware('role:supplier,admin')->group(function () {
        // Dashboard stats for supplier
        Route::get('dashboard-stats', [DashboardController::class, 'getMySupplierStats']);
        Route::get('{supplierId}/dashboard-stats', [DashboardController::class, 'getSupplierStats']);
    });

    // Main Store Platform Routes (Supplier only)
    Route::prefix('v1/main-store')->middleware('role:supplier,admin')->group(function () {
        // Dashboard
        Route::prefix('dashboard')->group(function () {
            Route::get('stats', [\App\Http\Controllers\Api\MainStore\DashboardController::class, 'stats']);
            Route::get('revenue', [\App\Http\Controllers\Api\MainStore\DashboardController::class, 'revenue']);
        });

        // Sub-Stores
        Route::apiResource('sub-stores', SubStoreController::class);
        Route::get('sub-stores/active', [SubStoreController::class, 'active']);
        Route::post('sub-stores/{id}/approve', [SubStoreController::class, 'approve']);
        Route::post('sub-stores/{id}/reject', [SubStoreController::class, 'reject']);

        // Published Products
        Route::apiResource('published-products', PublishedProductController::class);
        Route::get('published-products/by-store/{storeId}', [PublishedProductController::class, 'byStore']);
        Route::post('published-products/bulk-publish', [PublishedProductController::class, 'bulkPublish']);

        // Orders
        Route::apiResource('orders', MainStoreOrderController::class);
        Route::get('orders/by-store/{storeId}', [MainStoreOrderController::class, 'byStore']);
        Route::get('orders/tracking/{trackingNumber}', [MainStoreOrderController::class, 'tracking']);
        Route::put('orders/{id}/status', [MainStoreOrderController::class, 'updateStatus']);

        // Main Store Management (Sub-store oversight)
        Route::prefix('management')->group(function () {
            Route::get('substores/analytics', [\App\Http\Controllers\Api\MainStore\MainStoreManagementController::class, 'substoreAnalytics']);
            Route::get('substores/list', [\App\Http\Controllers\Api\MainStore\MainStoreManagementController::class, 'substoresList']);
            Route::get('substores/{id}/stats', [\App\Http\Controllers\Api\MainStore\MainStoreManagementController::class, 'substoreStats']);
            Route::get('substores/orders', [\App\Http\Controllers\Api\MainStore\MainStoreManagementController::class, 'allSubstoreOrders']);
            Route::get('substores/{id}/orders', [\App\Http\Controllers\Api\MainStore\MainStoreManagementController::class, 'substoreOrders']);
            Route::put('substores/orders/{id}/status', [\App\Http\Controllers\Api\MainStore\MainStoreManagementController::class, 'updateOrderStatus']);
        });

        // Supplier Products Import (Main Store can browse and import from suppliers)
        Route::prefix('supplier-products')->group(function () {
            Route::get('suppliers', [MainStoreSupplierProductController::class, 'suppliers']);
            Route::get('suppliers/{supplierId}', [MainStoreSupplierProductController::class, 'index']);
            Route::get('suppliers/{supplierId}/products/{productId}', [MainStoreSupplierProductController::class, 'show']);
            Route::post('suppliers/{supplierId}/products/{productId}/import', [MainStoreSupplierProductController::class, 'import']);
            Route::post('suppliers/{supplierId}/bulk-import', [MainStoreSupplierProductController::class, 'bulkImport']);
        });
    });

    // ==========================================================================
    // Supplier Platform Routes (Supplier role - for managing their own catalog)
    // ==========================================================================
    Route::prefix('v1/supplier')->middleware('role:supplier,admin')->group(function () {
        // Supplier's own dashboard
        Route::get('dashboard-stats', [DashboardController::class, 'getMySupplierStats']);

        // Supplier's own products
        Route::get('products/stats', [SupplierProductController::class, 'stats']);
        Route::apiResource('products', SupplierProductController::class);

        // Supplier's orders (orders containing their products)
        Route::get('orders/stats', [SupplierOrderController::class, 'stats']);
        Route::get('orders', [SupplierOrderController::class, 'index']);
        Route::get('orders/{id}', [SupplierOrderController::class, 'show']);
    });


    // Sub-Stores Platform Routes (Trader only)
    Route::prefix('v1/sub-stores')->middleware('role:trader,admin')->group(function () {
        // Trader store assignment routes
        Route::get('my-store', [StoreAssignmentController::class, 'myStore']);
        Route::post('request-store', [StoreAssignmentController::class, 'requestStore']);
        Route::get('available-stores', [StoreAssignmentController::class, 'available']);

        Route::prefix('{storeId}')->group(function () {
            // Dashboard stats
            Route::get('dashboard-stats', [DashboardController::class, 'getSubStoreStats']);

            // Products
            Route::get('products', [SubStoreProductController::class, 'index']);
            Route::get('products/published', [SubStoreProductController::class, 'published']);
            Route::get('products/{id}', [SubStoreProductController::class, 'show']);

            // Orders
            Route::apiResource('orders', SubStoreOrderController::class);
            Route::get('orders/tracking/{trackingNumber}', [SubStoreOrderController::class, 'tracking']);
        });
    });
});

// Storefront Routes (Public - No Auth Required for viewing)
Route::prefix('v1/storefront/{subStore}')->group(function () {
    // Products
    Route::get('products', [SubStoreProductController::class, 'index']);
    Route::get('products/published', [SubStoreProductController::class, 'published']);
    Route::get('products/{id}', [SubStoreProductController::class, 'show']);

    // Categories/Departments - scoped to store type
    // Route::get('categories', [SubStoreCategoryController::class, 'index']);
});

// =============================================================================
// Public Shop Routes (No Auth Required)
// =============================================================================

// Public Products - for shop frontend without auth
Route::prefix('v1/shop')->group(function () {
    Route::get('products', [PublishedProductController::class, 'publicIndex']);
    Route::get('products/{id}', [PublishedProductController::class, 'publicShow']);
    Route::get('categories', [DepartmentController::class, 'publicIndex']);
    Route::get('store-types', [StoreTypeController::class, 'active']);
    Route::get('brands', [BrandController::class, 'active']);

    // CMS Pages (Public)
    Route::get('pages/slug/{slug}', [\App\Http\Controllers\Api\Shop\PageController::class, 'getBySlug']);
    Route::get('pages/type/{type}', [\App\Http\Controllers\Api\Shop\PageController::class, 'getByType']);

    // Product Reviews
    Route::post('product-reviews', [PublishedProductController::class, 'storeReview']);
});

// =============================================================================
// Customer E-commerce Routes
// =============================================================================

// Cart Routes (Guest + Authenticated)
Route::prefix('v1/cart')->group(function () {
    Route::get('/', [CartController::class, 'index']);
    Route::post('/', [CartController::class, 'store']);
    Route::put('/{productId}', [CartController::class, 'update']);
    Route::delete('/{productId}', [CartController::class, 'destroy']);
    Route::delete('/', [CartController::class, 'clear']);

    // Merge guest cart (requires auth)
    Route::middleware('auth:sanctum')->post('/merge', [CartController::class, 'merge']);

    // Validate Coupon
    Route::middleware('auth:sanctum')->post('/validate-coupon', [CartController::class, 'validateCoupon']);
});

// Order Tracking (Public)
Route::post('v1/orders/track', [CustomerOrderController::class, 'track']);

// Customer Routes (Authenticated only)
Route::middleware('auth:sanctum')->prefix('v1/customer')->group(function () {
    // Profile
    Route::get('profile', [CustomerController::class, 'show']);
    Route::match(['put', 'post'], 'profile', [CustomerController::class, 'update']);
    Route::put('password', [CustomerController::class, 'updatePassword']);
    Route::get('dashboard', [CustomerController::class, 'dashboard']);

    // Orders
    Route::get('orders', [CustomerOrderController::class, 'index']);
    Route::get('orders/{id}', [CustomerOrderController::class, 'show']);
    Route::put('orders/{id}/cancel', [CustomerOrderController::class, 'cancel']);

    // Addresses
    Route::get('addresses', [AddressController::class, 'index']);
    Route::post('addresses', [AddressController::class, 'store']);
    Route::put('addresses/{id}', [AddressController::class, 'update']);
    Route::delete('addresses/{id}', [AddressController::class, 'destroy']);
    Route::put('addresses/{id}/default', [AddressController::class, 'setDefault']);
});

// Wishlist Routes (Authenticated only)
Route::middleware('auth:sanctum')->prefix('v1/wishlist')->group(function () {
    Route::get('/', [WishlistController::class, 'index']);
    Route::post('/', [WishlistController::class, 'store']);
    Route::post('/toggle', [WishlistController::class, 'toggle']);
    Route::post('/check', [WishlistController::class, 'check']);
    Route::delete('/{productId}', [WishlistController::class, 'destroy']);
    Route::delete('/', [WishlistController::class, 'clear']);
});

// Checkout (Authenticated only)
Route::middleware('auth:sanctum')->post('v1/checkout', [CheckoutController::class, 'store']);

// =============================================================================
// Integration Routes (ERP <-> Sub-Stores)
// =============================================================================
Route::prefix('v1/integration')->group(function () {
    Route::get('{tenantId}/products', [\App\Http\Controllers\Api\Integration\CatalogController::class, 'index']);
    Route::post('{tenantId}/orders', [\App\Http\Controllers\Api\Integration\OrderController::class, 'store']);
});

// Fallback route for API - ensures 404 returns JSON instead of HTML
Route::fallback(function (Request $request) {
    return response()->json([
        'success' => false,
        'message' => 'المسار المطلوب غير موجود',
        'path' => $request->path(),
        'url' => $request->fullUrl(),
        'method' => $request->method(),
    ], 404)->header('Content-Type', 'application/json');
});
