<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Product extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'supplier_id',
        'supplier_product_id',
        'imported_by',
        'imported_at',
        'name',
        'sku',
        'barcode',
        'description',
        'short_description',
        'store_type_id',
        'main_category_id',
        'sub_category_id',
        'brand_id',
        'model',
        'cost',
        'wholesale_price',
        'wholesale_price_includes_tax',
        'wholesale_tax_rate',
        'store_cost_price',
        'branch_price',
        'compare_price',
        'discount',
        'discount_type',
        'discount_start_date',
        'discount_end_date',
        'stock',
        'min_stock',
        'max_stock',
        'main_store_stock',
        'suppliers_stock',
        'weight',
        'dimensions',
        'unit',
        'enabled',
        'availability',
        'product_status',
        'unavailable_reason',
        'digital',
        'downloadable',
        'requires_shipping',
        'seo_title',
        'seo_description',
        'seo_keywords',
        'meta_keywords',
        'meta_tag_keywords',
        'meta_tags',
        'tags',
        'keywords',
        'main_image',
        'images',
        'videos',
        'documents',
        'shipping_class',
        'shipping_weight',
        'shipping_dimensions',
        'free_shipping',
        'shipping_cost',
        'tax_class',
        'tax_rate',
        'taxable',
        'requires_approval',
        'approval_status',
        'custom_fields',
        'variants',
        'attributes',
        'product_options',
        'specifications',
        'special_offers',
        'bundle_offers',
        'cross_sell_products',
        'up_sell_products',
        'reward_points',
        'loyalty_program',
        'loyalty_multiplier',
        'warranty',
        'warranty_period',
        'warranty_type',
        'customer_categories',
        'image_properties',
        'status',
        'featured',
    ];

    protected $casts = [
        'name' => 'array',
        'description' => 'array',
        'short_description' => 'array',
        'dimensions' => 'array',
        'seo_title' => 'array',
        'seo_description' => 'array',
        'images' => 'array',
        'videos' => 'array',
        'documents' => 'array',
        'shipping_dimensions' => 'array',
        'custom_fields' => 'array',
        'variants' => 'array',
        'attributes' => 'array',
        'product_options' => 'array',
        'specifications' => 'array',
        'special_offers' => 'array',
        'bundle_offers' => 'array',
        'cross_sell_products' => 'array',
        'up_sell_products' => 'array',
        'customer_categories' => 'array',
        'image_properties' => 'array',
        'meta_tags' => 'array',
        'tags' => 'array',
        'keywords' => 'array',
        'wholesale_price_includes_tax' => 'boolean',
        'enabled' => 'boolean',
        'featured' => 'boolean',
        'digital' => 'boolean',
        'downloadable' => 'boolean',
        'requires_shipping' => 'boolean',
        'free_shipping' => 'boolean',
        'taxable' => 'boolean',
        'requires_approval' => 'boolean',
        'loyalty_program' => 'boolean',
        'discount_start_date' => 'date',
        'discount_end_date' => 'date',
        'cost' => 'decimal:2',
        'wholesale_price' => 'decimal:2',
        'wholesale_tax_rate' => 'decimal:2',
        'store_cost_price' => 'decimal:2',
        'branch_price' => 'decimal:2',
        'compare_price' => 'decimal:2',
        'discount' => 'decimal:2',
        'weight' => 'decimal:2',
        'shipping_weight' => 'decimal:2',
        'shipping_cost' => 'decimal:2',
        'tax_rate' => 'decimal:2',
        'loyalty_multiplier' => 'decimal:2',
    ];

    // Relationships
    public function storeType(): BelongsTo
    {
        return $this->belongsTo(StoreType::class);
    }

    public function mainCategory(): BelongsTo
    {
        return $this->belongsTo(Department::class, 'main_category_id');
    }

    public function subCategory(): BelongsTo
    {
        return $this->belongsTo(Department::class, 'sub_category_id');
    }

    public function brand(): BelongsTo
    {
        return $this->belongsTo(Brand::class);
    }

    public function publishedProducts(): HasMany
    {
        return $this->hasMany(PublishedProduct::class);
    }

    public function supplierProduct(): BelongsTo
    {
        return $this->belongsTo(SupplierProduct::class);
    }

    public function importedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'imported_by');
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    /**
     * Check if this product was imported from a supplier
     */
    public function wasImportedFromSupplier(): bool
    {
        return $this->supplier_product_id !== null;
    }

    /**
     * Get the supplier for this product (if imported)
     */
    public function getSupplierAttribute(): ?Supplier
    {
        return $this->supplierProduct?->supplier;
    }
}
