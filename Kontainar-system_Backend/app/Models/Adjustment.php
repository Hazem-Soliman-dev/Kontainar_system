<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Adjustment extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'adjustment_number',
        'title',
        'type',
        'status',
        'priority',
        'warehouse_id',
        'description',
        'notes',
        'reason',
        'adjusted_at',
        'adjustment_date',
        'created_by',
        'approved_by',
        'items',
        'total_items',
        'total_value',
    ];

    protected $casts = [
        'title' => 'array',
        'description' => 'array',
        'notes' => 'array',
        'reason' => 'array',
        'items' => 'array',
        'adjusted_at' => 'datetime',
        'adjustment_date' => 'date',
        'total_items' => 'integer',
        'total_value' => 'decimal:2',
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
