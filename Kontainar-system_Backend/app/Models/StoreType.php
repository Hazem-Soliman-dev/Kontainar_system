<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class StoreType extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name', 'name_en', 'code', 'description', 'description_en',
        'enabled', 'sort_order',
    ];

    protected $casts = [
        'enabled' => 'boolean',
    ];

    // Relationships
    public function departments(): HasMany
    {
        return $this->hasMany(Department::class);
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }
}
