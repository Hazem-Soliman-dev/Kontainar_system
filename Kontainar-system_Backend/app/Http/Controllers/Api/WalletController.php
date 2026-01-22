<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Wallet;
use App\Models\WalletTransaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Wallet Controller
 * 
 * Handles wallet operations for traders and suppliers.
 * Supports multi-currency balances with 10 currencies.
 */
class WalletController extends Controller
{
    /**
     * Get current user's wallet(s)
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        if (!$user->hub_user_id) {
            return response()->json([
                'success' => false,
                'message' => 'User not linked to Hub account',
            ], 400);
        }

        $wallets = Wallet::where('hub_user_id', $user->hub_user_id)
            ->with(['transactions' => fn($q) => $q->limit(5)])
            ->get();

        // If no wallet exists, create default SAR wallet
        if ($wallets->isEmpty()) {
            $wallet = Wallet::getOrCreateForHubUser(
                $user->hub_user_id,
                $user->role ?? 'trader',
                'SAR'
            );
            $wallets = collect([$wallet]);
        }

        return response()->json([
            'success' => true,
            'data' => $wallets,
            'currencies' => Wallet::CURRENCIES,
        ]);
    }

    /**
     * Get a specific wallet by currency
     */
    public function show(Request $request, string $currency): JsonResponse
    {
        $user = $request->user();
        $currency = strtoupper($currency);

        if (!array_key_exists($currency, Wallet::CURRENCIES)) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid currency',
            ], 400);
        }

        $wallet = Wallet::where('hub_user_id', $user->hub_user_id)
            ->where('currency', $currency)
            ->first();

        if (!$wallet) {
            // Create wallet on demand
            $wallet = Wallet::getOrCreateForHubUser(
                $user->hub_user_id,
                $user->role ?? 'trader',
                $currency
            );
        }

        return response()->json([
            'success' => true,
            'data' => $wallet,
        ]);
    }

    /**
     * Get wallet transaction history
     */
    public function transactions(Request $request, string $currency): JsonResponse
    {
        $user = $request->user();
        $currency = strtoupper($currency);

        $wallet = Wallet::where('hub_user_id', $user->hub_user_id)
            ->where('currency', $currency)
            ->first();

        if (!$wallet) {
            return response()->json([
                'success' => false,
                'message' => 'Wallet not found',
            ], 404);
        }

        $query = $wallet->transactions();

        // Filter by type
        if ($request->has('type')) {
            $query->where('type', $request->input('type'));
        }

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->input('status'));
        }

        // Date range
        if ($request->has('from')) {
            $query->whereDate('created_at', '>=', $request->input('from'));
        }
        if ($request->has('to')) {
            $query->whereDate('created_at', '<=', $request->input('to'));
        }

        $transactions = $query->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $transactions,
            'wallet' => $wallet,
        ]);
    }

    /**
     * Deposit money into wallet (admin or payment gateway)
     */
    public function deposit(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'hub_user_id' => 'required|string',
            'currency' => ['required', 'string', Rule::in(array_keys(Wallet::CURRENCIES))],
            'amount' => 'required|numeric|min:0.01',
            'description' => 'nullable|string|max:500',
        ]);

        $wallet = Wallet::getOrCreateForHubUser(
            $validated['hub_user_id'],
            'trader', // Will be ignored if wallet exists
            strtoupper($validated['currency'])
        );

        if (!$wallet->canTransact()) {
            return response()->json([
                'success' => false,
                'message' => 'Wallet is not active',
            ], 400);
        }

        $amountInMinorUnits = Wallet::toMinorUnits(
            $validated['amount'],
            $wallet->currency
        );

        try {
            $transaction = $wallet->credit($amountInMinorUnits, 'deposit', [
                'description' => $validated['description'] ?? 'Deposit',
                'initiated_by' => $request->user()->id,
                'initiated_by_type' => $request->user()->isAdmin() ? 'admin' : 'user',
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Deposit successful',
                'data' => [
                    'transaction' => $transaction,
                    'wallet' => $wallet->fresh(),
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 400);
        }
    }

    /**
     * Withdraw money from wallet
     */
    public function withdraw(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'currency' => ['required', 'string', Rule::in(array_keys(Wallet::CURRENCIES))],
            'amount' => 'required|numeric|min:0.01',
            'description' => 'nullable|string|max:500',
        ]);

        $currency = strtoupper($validated['currency']);

        $wallet = Wallet::where('hub_user_id', $user->hub_user_id)
            ->where('currency', $currency)
            ->first();

        if (!$wallet) {
            return response()->json([
                'success' => false,
                'message' => 'Wallet not found',
            ], 404);
        }

        $amountInMinorUnits = Wallet::toMinorUnits($validated['amount'], $currency);

        try {
            $transaction = $wallet->debit($amountInMinorUnits, 'withdrawal', [
                'description' => $validated['description'] ?? 'Withdrawal',
                'initiated_by' => $user->id,
                'initiated_by_type' => 'user',
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Withdrawal successful',
                'data' => [
                    'transaction' => $transaction,
                    'wallet' => $wallet->fresh(),
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 400);
        }
    }

    /**
     * Transfer between wallets
     */
    public function transfer(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'currency' => ['required', 'string', Rule::in(array_keys(Wallet::CURRENCIES))],
            'recipient_hub_user_id' => 'required|string',
            'amount' => 'required|numeric|min:0.01',
            'description' => 'nullable|string|max:500',
        ]);

        $currency = strtoupper($validated['currency']);

        // Get sender wallet
        $senderWallet = Wallet::where('hub_user_id', $user->hub_user_id)
            ->where('currency', $currency)
            ->first();

        if (!$senderWallet) {
            return response()->json([
                'success' => false,
                'message' => 'Your wallet not found',
            ], 404);
        }

        // Get or create recipient wallet
        $recipientWallet = Wallet::getOrCreateForHubUser(
            $validated['recipient_hub_user_id'],
            'trader',
            $currency
        );

        if ($senderWallet->id === $recipientWallet->id) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot transfer to self',
            ], 400);
        }

        $amountInMinorUnits = Wallet::toMinorUnits($validated['amount'], $currency);

        try {
            $transactions = $senderWallet->transferTo(
                $recipientWallet,
                $amountInMinorUnits,
                $validated['description'] ?? null
            );

            return response()->json([
                'success' => true,
                'message' => 'Transfer successful',
                'data' => [
                    'transactions' => $transactions,
                    'sender_wallet' => $senderWallet->fresh(),
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 400);
        }
    }

    /**
     * Get supported currencies
     */
    public function currencies(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => Wallet::CURRENCIES,
        ]);
    }
}
