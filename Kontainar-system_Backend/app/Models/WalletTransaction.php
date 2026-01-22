<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WalletTransaction extends Model
{
    /**
     * Transaction types
     */
    public const TYPE_DEPOSIT = 'deposit';
    public const TYPE_WITHDRAWAL = 'withdrawal';
    public const TYPE_TRANSFER_IN = 'transfer_in';
    public const TYPE_TRANSFER_OUT = 'transfer_out';
    public const TYPE_ORDER_PAYMENT = 'order_payment';
    public const TYPE_ORDER_REFUND = 'order_refund';
    public const TYPE_COMMISSION = 'commission';
    public const TYPE_BONUS = 'bonus';
    public const TYPE_ADJUSTMENT = 'adjustment';

    /**
     * Transaction statuses
     */
    public const STATUS_PENDING = 'pending';
    public const STATUS_COMPLETED = 'completed';
    public const STATUS_FAILED = 'failed';
    public const STATUS_CANCELLED = 'cancelled';

    protected $fillable = [
        'wallet_id',
        'reference',
        'type',
        'amount',
        'currency',
        'balance_after',
        'status',
        'related_wallet_id',
        'order_id',
        'description',
        'metadata',
        'initiated_by',
        'initiated_by_type',
    ];

    protected $casts = [
        'amount' => 'integer',
        'balance_after' => 'integer',
        'metadata' => 'array',
    ];

    // =====================
    // Relationships
    // =====================

    /**
     * The wallet this transaction belongs to
     */
    public function wallet(): BelongsTo
    {
        return $this->belongsTo(Wallet::class);
    }

    /**
     * Related wallet (for transfers)
     */
    public function relatedWallet(): BelongsTo
    {
        return $this->belongsTo(Wallet::class, 'related_wallet_id');
    }

    /**
     * The user who initiated this transaction
     */
    public function initiator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'initiated_by');
    }

    /**
     * Related order
     */
    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    // =====================
    // Helpers
    // =====================

    /**
     * Check if transaction is a credit (money in)
     */
    public function isCredit(): bool
    {
        return $this->amount > 0;
    }

    /**
     * Check if transaction is a debit (money out)
     */
    public function isDebit(): bool
    {
        return $this->amount < 0;
    }

    /**
     * Get absolute amount
     */
    public function getAbsoluteAmountAttribute(): int
    {
        return abs($this->amount);
    }

    /**
     * Get formatted amount
     */
    public function getFormattedAmountAttribute(): string
    {
        $decimals = Wallet::CURRENCIES[$this->currency]['decimals'] ?? 2;
        $divisor = pow(10, $decimals);
        $formatted = number_format(abs($this->amount) / $divisor, $decimals);
        $symbol = Wallet::CURRENCIES[$this->currency]['symbol'] ?? $this->currency;
        $prefix = $this->isCredit() ? '+' : '-';
        
        return "{$prefix}{$formatted} {$symbol}";
    }

    /**
     * Get type label for display
     */
    public function getTypeLabelAttribute(): string
    {
        return match($this->type) {
            self::TYPE_DEPOSIT => 'إيداع / Deposit',
            self::TYPE_WITHDRAWAL => 'سحب / Withdrawal',
            self::TYPE_TRANSFER_IN => 'تحويل وارد / Transfer In',
            self::TYPE_TRANSFER_OUT => 'تحويل صادر / Transfer Out',
            self::TYPE_ORDER_PAYMENT => 'دفع طلب / Order Payment',
            self::TYPE_ORDER_REFUND => 'استرداد طلب / Order Refund',
            self::TYPE_COMMISSION => 'عمولة / Commission',
            self::TYPE_BONUS => 'مكافأة / Bonus',
            self::TYPE_ADJUSTMENT => 'تعديل / Adjustment',
            default => $this->type,
        };
    }

    // =====================
    // Scopes
    // =====================

    /**
     * Scope to filter by type
     */
    public function scopeOfType($query, string $type)
    {
        return $query->where('type', $type);
    }

    /**
     * Scope to filter completed transactions
     */
    public function scopeCompleted($query)
    {
        return $query->where('status', self::STATUS_COMPLETED);
    }

    /**
     * Scope to filter credits only
     */
    public function scopeCredits($query)
    {
        return $query->where('amount', '>', 0);
    }

    /**
     * Scope to filter debits only
     */
    public function scopeDebits($query)
    {
        return $query->where('amount', '<', 0);
    }
}
