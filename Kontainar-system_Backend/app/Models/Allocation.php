<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Allocation extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'allocation_number',
        'title',
        'status',
        'priority',
        'warehouse_id',
        'sub_store_id',
        'description',
        'notes',
        'planned_date',
        'allocated_at',
        'shipped_at',
        'received_at',
        'expected_delivery_date',
        'created_by',
        'allocated_by',
        'shipped_by',
        'received_by',
        'total_items',
        'total_value',
        'items',
    ];

    protected $casts = [
        'title' => 'array',
        'description' => 'array',
        'notes' => 'array',
        'items' => 'array',
        'planned_date' => 'date',
        'allocated_at' => 'datetime',
        'shipped_at' => 'datetime',
        'received_at' => 'datetime',
        'expected_delivery_date' => 'date',
        'total_items' => 'integer',
        'total_value' => 'decimal:2',
    ];

    // Relationships
    public function warehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class);
    }

    public function subStore(): BelongsTo
    {
        return $this->belongsTo(SubStore::class);
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function allocatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'allocated_by');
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
