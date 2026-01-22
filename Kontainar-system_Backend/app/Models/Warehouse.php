<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Warehouse extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name',
        'code',
        'type',
        'status',
        'address',
        'city',
        'region',
        'country',
        'latitude',
        'longitude',
        'manager',
        'manager_email',
        'manager_phone',
        'capacity',
        'used_capacity',
        'available_capacity',
        'temperature',
        'humidity',
        'security_level',
        'operating_hours',
        'services',
        'equipment',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'name' => 'array',
        'address' => 'array',
        'services' => 'array',
        'equipment' => 'array',
        'notes' => 'array',
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
        'capacity' => 'integer',
        'used_capacity' => 'integer',
        'available_capacity' => 'integer',
    ];

    // Relationships
    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function inventory(): HasMany
    {
        return $this->hasMany(Inventory::class);
    }

    public function transfersFrom(): HasMany
    {
        return $this->hasMany(Transfer::class, 'from_warehouse_id');
    }

    public function transfersTo(): HasMany
    {
        return $this->hasMany(Transfer::class, 'to_warehouse_id');
    }

    public function adjustments(): HasMany
    {
        return $this->hasMany(Adjustment::class);
    }

    public function stocktakes(): HasMany
    {
        return $this->hasMany(Stocktake::class);
    }

    public function replenishments(): HasMany
    {
        return $this->hasMany(Replenishment::class);
    }

    public function allocations(): HasMany
    {
        return $this->hasMany(Allocation::class);
    }
}
