<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Department extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name', 'name_en', 'code', 'type', 'parent_id', 'store_type_id',
        'description', 'description_en', 'image',
        'meta_keywords', 'seo_keywords',
        'enabled', 'sort_order',
    ];

    protected $casts = [
        'enabled' => 'boolean',
    ];

    // Relationships
    public function parent(): BelongsTo
    {
        return $this->belongsTo(Department::class, 'parent_id');
    }

    public function subDepartments(): HasMany
    {
        return $this->hasMany(Department::class, 'parent_id');
    }

    public function storeType(): BelongsTo
    {
        return $this->belongsTo(StoreType::class);
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class, 'main_category_id');
    }
}
