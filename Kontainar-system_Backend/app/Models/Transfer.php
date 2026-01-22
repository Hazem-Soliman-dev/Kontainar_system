<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Transfer extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'transfer_number',
        'title',
        'status',
        'priority',
        'from_warehouse_id',
        'to_warehouse_id',
        'description',
        'notes',
        'requested_at',
        'shipped_at',
        'received_at',
        'expected_delivery_date',
        'created_by',
        'approved_by',
        'shipped_by',
        'received_by',
        'shipping_method',
        'tracking_number',
        'items',
    ];

    protected $casts = [
        'title' => 'array',
        'description' => 'array',
        'notes' => 'array',
        'items' => 'array',
        'requested_at' => 'datetime',
        'shipped_at' => 'datetime',
        'received_at' => 'datetime',
        'expected_delivery_date' => 'date',
    ];

    // Relationships
    public function fromWarehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class, 'from_warehouse_id');
    }

    public function toWarehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class, 'to_warehouse_id');
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function approvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function shippedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'shipped_by');
    }

    public function receivedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'received_by');
    }
}
