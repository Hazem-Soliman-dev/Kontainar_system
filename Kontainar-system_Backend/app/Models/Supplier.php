<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Supplier extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'hub_user_id',
        'name',
        'email',
        'phone',
        'company_name',
        'business_type',
        'status',
        'address',
        'city',
        'country',
        'logo',
        'metadata',
    ];

    protected $casts = [
        'metadata' => 'array',
    ];

    // Relationships
    public function products(): HasMany
    {
        return $this->hasMany(SupplierProduct::class);
    }

    /**
     * Get orders that contain this supplier's products
     */
    public function orders()
    {
        return Order::whereHas('items', function ($query) {
            $query->whereHas('product', function ($q) {
                $q->whereHas('supplierProduct', function ($sq) {
                    $sq->where('supplier_id', $this->id);
                });
            });
        });
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    /**
     * Get the supplier by hub user ID
     */
    public static function findByHubUserId(string $hubUserId)
    {
        return static::where('hub_user_id', $hubUserId)->first();
    }
}
