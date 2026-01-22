<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Replenishment extends Model
{
    use SoftDeletes;

    protected $table = 'replenishment';

    protected $fillable = [
        'replenishment_number',
        'title',
        'status',
        'priority',
        'source',
        'warehouse_id',
        'description',
        'notes',
        'planned_date',
        'order_date',
        'expected_delivery_date',
        'received_at',
        'completed_at',
        'created_by',
        'approved_by',
        'total_items',
        'total_cost',
        'items',
    ];

    protected $casts = [
        'title' => 'array',
        'description' => 'array',
        'notes' => 'array',
        'items' => 'array',
        'planned_date' => 'date',
        'order_date' => 'date',
        'expected_delivery_date' => 'date',
        'received_at' => 'datetime',
        'completed_at' => 'datetime',
        'total_items' => 'integer',
        'total_cost' => 'decimal:2',
    ];

    // Relationships
    public function warehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class);
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function approvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }
}
