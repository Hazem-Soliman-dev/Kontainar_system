<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PublishedProduct extends Model
{
    protected $fillable = [
        'product_id', 'sub_store_id', 'main_store_price',
        'status', 'published_at', 'unpublished_at', 'settings',
    ];

    protected $casts = [
        'main_store_price' => 'decimal:2',
        'published_at' => 'datetime',
        'unpublished_at' => 'datetime',
        'settings' => 'array',
    ];

    // Relationships
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function subStore(): BelongsTo
    {
        return $this->belongsTo(SubStore::class);
    }
}
