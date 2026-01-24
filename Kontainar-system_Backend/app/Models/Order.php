<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Order extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'order_number',
        'sub_store_id',
        'supplier_id',
        'customer_id',
        'customer',
        'items',
        'subtotal',
        'tax',
        'shipping_cost',
        'discount',
        'total_amount',
        'status',
        'payment_status',
        'payment_method',
        'transaction_id',
        'coupon_id',
        'shipping_address',
        'billing_address',
        'tracking_number',
        'carrier',
        'shipped_at',
        'delivered_at',
        'notes',
        'idempotency_key',
    ];

    protected $casts = [
        'customer' => 'array',
        'items' => 'array',
        'shipping_address' => 'array',
        'billing_address' => 'array',
        'subtotal' => 'decimal:2',
        'tax' => 'decimal:2',
        'shipping_cost' => 'decimal:2',
        'discount' => 'decimal:2',
        'total_amount' => 'decimal:2',
        'shipped_at' => 'datetime',
        'delivered_at' => 'datetime',
    ];

    // Relationships
    public function subStore(): BelongsTo
    {
        return $this->belongsTo(SubStore::class);
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'customer_id');
    }

    public function coupon(): BelongsTo
    {
        return $this->belongsTo(Coupon::class);
    }

    public function orderItems(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(OrderItem::class);
    }
}
