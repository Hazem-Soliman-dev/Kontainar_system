<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\SubStore;
use App\Services\SsoVerificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Exception;

/**
 * SSO Authentication Controller
 *
 * Handles SSO authentication from the Hub system.
 * Verifies Hub JWT tokens and creates/updates local user sessions.
 */
class SsoController extends Controller
{
    /**
     * Verify SSO token and authenticate user
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function verify(Request $request): JsonResponse
    {
        $request->validate([
            'sso_token' => 'required|string',
        ]);

        try {
            $ssoService = new SsoVerificationService();
            $payload = $ssoService->verifyToken($request->input('sso_token'));

            // Find or create user by hub_user_id
            $user = User::updateOrCreate(
                ['hub_user_id' => $payload->sub],
                [
                    'email' => $payload->email,
                    'name' => $payload->email, // Use email as name if not provided
                    'role' => $payload->role,
                    'password' => null, // SSO users don't have local passwords
                    'is_main_store_admin' => $payload->is_main_store_admin ?? false,
                ]
            );

            // Create Sanctum token for API access
            $token = $user->createToken('sso-session')->plainTextToken;

            // Determine redirect path based on role
            $redirectPath = $this->getRedirectPath($user, $payload);

            return response()->json([
                'success' => true,
                'message' => 'SSO authentication successful',
                'data' => [
                    'user' => $user,
                    'token' => $token,
                    'redirect' => $redirectPath,
                ],
            ]);
        } catch (Exception $e) {
            \Log::error('[SSO] Verification failed: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'SSO authentication failed',
                'error' => config('app.debug') ? $e->getMessage() : 'Invalid or expired token',
            ], 401);
        }
    }

    /**
     * Get redirect path based on user role and assigned store
     */
    private function getRedirectPath(User $user, object $payload): string
    {
        // Super Admin and Admin users stay on store (don't redirect to dashboard)
        if ($user->role === 'super_admin' || $user->role === 'admin') {
            return '/';
        }

        // Supplier role - check if main store admin
        if ($payload->role === 'supplier') {
            // Check if this supplier has main store admin privileges
            // Main store admins have access to /main-store dashboard
            if ($user->is_main_store_admin) {
                return '/main-store';
            }

            // Regular supplier goes to their supplier dashboard
            return "/suppliers/{$user->id}/dashboard";
        }

        // Trader role - check for assigned sub-store
        if ($payload->role === 'trader') {
            // Check if trader has an assigned sub-store
            $subStore = SubStore::where('hub_trader_id', $payload->sub)->first();

            if ($subStore) {
                return "/sub-stores/{$subStore->id}/dashboard";
            }

            // No store assigned - go to store selector
            return '/sub-stores/select';
        }

        // Default fallback to platform selector
        return '/admin';
    }

    /**
     * Get current user info from SSO session
     */
    public function me(Request $request): JsonResponse
    {
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Not authenticated',
            ], 401);
        }

        // Get associated sub-store if trader
        $subStore = null;
        if ($user->role === 'trader' && $user->hub_user_id) {
            $subStore = SubStore::where('hub_trader_id', $user->hub_user_id)->first();
        }

        return response()->json([
            'success' => true,
            'data' => [
                'user' => $user,
                'sub_store' => $subStore,
            ],
        ]);
    }
}
