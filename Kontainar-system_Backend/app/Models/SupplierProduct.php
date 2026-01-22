<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class SupplierProduct extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'supplier_id',
        'name',
        'sku',
        'barcode',
        'description',
        'short_description',
        'supplier_price',
        'suggested_retail_price',
        'cost',
        'stock',
        'min_order_quantity',
        'main_image',
        'images',
        'brand_id',
        'category',
        'unit',
        'weight',
        'dimensions',
        'specifications',
        'status',
    ];

    protected $casts = [
        'name' => 'array',
        'description' => 'array',
        'short_description' => 'array',
        'images' => 'array',
        'dimensions' => 'array',
        'specifications' => 'array',
        'supplier_price' => 'decimal:2',
        'suggested_retail_price' => 'decimal:2',
        'cost' => 'decimal:2',
        'weight' => 'decimal:2',
    ];

    // Relationships
    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function brand(): BelongsTo
    {
        return $this->belongsTo(Brand::class);
    }

    /**
     * Get all system products that were imported from this supplier product
     */
    public function importedProducts(): HasMany
    {
        return $this->hasMany(Product::class, 'supplier_product_id');
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopeAvailable($query)
    {
        return $query->where('status', 'active')->where('stock', '>', 0);
    }

    /**
     * Check if this product has been imported into the system
     */
    public function isImported(): bool
    {
        return $this->importedProducts()->exists();
    }

    /**
     * Import this supplier product into the system catalog
     */
    public function importToSystem(int $importedBy): Product
    {
        $product = Product::create([
            'supplier_product_id' => $this->id,
            'imported_by' => $importedBy,
            'imported_at' => now(),
            'name' => $this->name,
            'sku' => $this->sku . '-SYS',
            'barcode' => $this->barcode,
            'description' => $this->description,
            'short_description' => $this->short_description,
            'cost' => $this->cost ?? $this->supplier_price,
            'wholesale_price' => $this->supplier_price,
            'branch_price' => $this->suggested_retail_price ?? $this->supplier_price * 1.3,
            'stock' => 0, // System stock starts at 0
            'suppliers_stock' => $this->stock,
            'main_image' => $this->main_image,
            'images' => $this->images,
            'brand_id' => $this->brand_id,
            'unit' => $this->unit,
            'weight' => $this->weight,
            'dimensions' => $this->dimensions,
            'specifications' => $this->specifications,
            'status' => 'active',
            'enabled' => true,
        ]);

        return $product;
    }

    /**
     * Sync updates to imported system products
     */
    public function syncToImportedProducts(): int
    {
        $updated = 0;
        
        foreach ($this->importedProducts as $product) {
            $product->update([
                'name' => $this->name,
                'description' => $this->description,
                'short_description' => $this->short_description,
                'cost' => $this->cost ?? $this->supplier_price,
                'wholesale_price' => $this->supplier_price,
                'suppliers_stock' => $this->stock,
                'main_image' => $this->main_image,
                'images' => $this->images,
                'specifications' => $this->specifications,
            ]);
            $updated++;
        }

        return $updated;
    }
}
