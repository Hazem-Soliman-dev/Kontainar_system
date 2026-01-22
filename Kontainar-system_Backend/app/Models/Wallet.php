<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Wallet extends Model
{
    /**
     * Supported currencies
     */
    public const CURRENCIES = [
        'SAR' => ['name' => 'Saudi Riyal', 'symbol' => 'ر.س', 'decimals' => 2],
        'AED' => ['name' => 'UAE Dirham', 'symbol' => 'د.إ', 'decimals' => 2],
        'QAR' => ['name' => 'Qatari Riyal', 'symbol' => 'ر.ق', 'decimals' => 2],
        'EGP' => ['name' => 'Egyptian Pound', 'symbol' => 'ج.م', 'decimals' => 2],
        'BHD' => ['name' => 'Bahraini Dinar', 'symbol' => 'د.ب', 'decimals' => 3],
        'JOD' => ['name' => 'Jordanian Dinar', 'symbol' => 'د.أ', 'decimals' => 3],
        'KWD' => ['name' => 'Kuwaiti Dinar', 'symbol' => 'د.ك', 'decimals' => 3],
        'OMR' => ['name' => 'Omani Rial', 'symbol' => 'ر.ع', 'decimals' => 3],
        'YER' => ['name' => 'Yemeni Rial', 'symbol' => 'ر.ي', 'decimals' => 2],
        'USD' => ['name' => 'US Dollar', 'symbol' => '$', 'decimals' => 2],
    ];

    /**
     * Wallet types
     */
    public const TYPE_TRADER = 'trader';
    public const TYPE_SUPPLIER = 'supplier';

    /**
     * Wallet statuses
     */
    public const STATUS_ACTIVE = 'active';
    public const STATUS_FROZEN = 'frozen';
    public const STATUS_CLOSED = 'closed';

    protected $fillable = [
        'user_id',
        'hub_user_id',
        'type',
        'currency',
        'balance',
        'pending_balance',
        'status',
        'metadata',
    ];

    protected $casts = [
        'balance' => 'integer',
        'pending_balance' => 'integer',
        'metadata' => 'array',
    ];

    // =====================
    // Relationships
    // =====================

    /**
     * The user who owns this wallet
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Transactions on this wallet
     */
    public function transactions(): HasMany
    {
        return $this->hasMany(WalletTransaction::class)->orderBy('created_at', 'desc');
    }

    // =====================
    // Balance Methods
    // =====================

    /**
     * Get formatted balance (converts from minor units)
     */
    public function getFormattedBalanceAttribute(): string
    {
        return $this->formatAmount($this->balance);
    }

    /**
     * Get formatted pending balance
     */
    public function getFormattedPendingBalanceAttribute(): string
    {
        return $this->formatAmount($this->pending_balance);
    }

    /**
     * Get available balance (balance - pending)
     */
    public function getAvailableBalanceAttribute(): int
    {
        return $this->balance - $this->pending_balance;
    }

    /**
     * Format amount from minor units to display format
     */
    public function formatAmount(int $amount): string
    {
        $decimals = self::CURRENCIES[$this->currency]['decimals'] ?? 2;
        $divisor = pow(10, $decimals);
        $formatted = number_format($amount / $divisor, $decimals);
        $symbol = self::CURRENCIES[$this->currency]['symbol'] ?? $this->currency;
        
        return "{$formatted} {$symbol}";
    }

    /**
     * Convert display amount to minor units
     */
    public static function toMinorUnits(float $amount, string $currency): int
    {
        $decimals = self::CURRENCIES[$currency]['decimals'] ?? 2;
        $multiplier = pow(10, $decimals);
        
        return (int) round($amount * $multiplier);
    }

    // =====================
    // Transaction Methods
    // =====================

    /**
     * Check if wallet can perform transaction
     */
    public function canTransact(): bool
    {
        return $this->status === self::STATUS_ACTIVE;
    }

    /**
     * Check if wallet has sufficient balance
     */
    public function hasSufficientBalance(int $amount): bool
    {
        return $this->available_balance >= $amount;
    }

    /**
     * Credit amount to wallet (add money)
     */
    public function credit(int $amount, string $type, array $options = []): WalletTransaction
    {
        if (!$this->canTransact()) {
            throw new \Exception('Wallet is not active');
        }

        $this->balance += $amount;
        $this->save();

        return $this->createTransaction($amount, $type, $options);
    }

    /**
     * Debit amount from wallet (remove money)
     */
    public function debit(int $amount, string $type, array $options = []): WalletTransaction
    {
        if (!$this->canTransact()) {
            throw new \Exception('Wallet is not active');
        }

        if (!$this->hasSufficientBalance($amount)) {
            throw new \Exception('Insufficient balance');
        }

        $this->balance -= $amount;
        $this->save();

        return $this->createTransaction(-$amount, $type, $options);
    }

    /**
     * Transfer to another wallet
     */
    public function transferTo(Wallet $recipient, int $amount, ?string $description = null): array
    {
        if ($this->currency !== $recipient->currency) {
            throw new \Exception('Currency mismatch - both wallets must have same currency');
        }

        if (!$this->canTransact() || !$recipient->canTransact()) {
            throw new \Exception('One or both wallets are not active');
        }

        if (!$this->hasSufficientBalance($amount)) {
            throw new \Exception('Insufficient balance');
        }

        $reference = (string) Str::uuid();

        // Debit from sender
        $this->balance -= $amount;
        $this->save();

        $outTransaction = $this->createTransaction(-$amount, 'transfer_out', [
            'related_wallet_id' => $recipient->id,
            'description' => $description ?? "Transfer to wallet #{$recipient->id}",
            'reference' => $reference,
        ]);

        // Credit to recipient
        $recipient->balance += $amount;
        $recipient->save();

        $inTransaction = $recipient->createTransaction($amount, 'transfer_in', [
            'related_wallet_id' => $this->id,
            'description' => $description ?? "Transfer from wallet #{$this->id}",
            'reference' => $reference,
        ]);

        return [
            'out' => $outTransaction,
            'in' => $inTransaction,
        ];
    }

    /**
     * Create a transaction record
     */
    protected function createTransaction(int $amount, string $type, array $options = []): WalletTransaction
    {
        return WalletTransaction::create([
            'wallet_id' => $this->id,
            'reference' => $options['reference'] ?? (string) Str::uuid(),
            'type' => $type,
            'amount' => $amount,
            'currency' => $this->currency,
            'balance_after' => $this->balance,
            'status' => $options['status'] ?? 'completed',
            'related_wallet_id' => $options['related_wallet_id'] ?? null,
            'order_id' => $options['order_id'] ?? null,
            'description' => $options['description'] ?? null,
            'metadata' => $options['metadata'] ?? null,
            'initiated_by' => $options['initiated_by'] ?? null,
            'initiated_by_type' => $options['initiated_by_type'] ?? 'system',
        ]);
    }

    // =====================
    // Static Methods
    // =====================

    /**
     * Get or create wallet for a hub user
     */
    public static function getOrCreateForHubUser(
        string $hubUserId,
        string $type = 'trader',
        string $currency = 'SAR'
    ): self {
        return self::firstOrCreate(
            [
                'hub_user_id' => $hubUserId,
                'currency' => $currency,
            ],
            [
                'type' => $type,
                'balance' => 0,
                'pending_balance' => 0,
                'status' => self::STATUS_ACTIVE,
            ]
        );
    }
}
