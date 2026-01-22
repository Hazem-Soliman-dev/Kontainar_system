<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Stocktake extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'stocktake_number',
        'title',
        'status',
        'priority',
        'warehouse_id',
        'description',
        'notes',
        'planned_date',
        'started_at',
        'completed_at',
        'created_by',
        'conducted_by',
        'approved_by',
        'total_items',
        'counted_items',
        'discrepancies',
        'total_value',
        'items',
    ];

    protected $casts = [
        'title' => 'array',
        'description' => 'array',
        'notes' => 'array',
        'items' => 'array',
        'planned_date' => 'date',
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
        'total_items' => 'integer',
        'counted_items' => 'integer',
        'discrepancies' => 'integer',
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

    public function conductedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'conducted_by');
    }

    public function approvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }
}
