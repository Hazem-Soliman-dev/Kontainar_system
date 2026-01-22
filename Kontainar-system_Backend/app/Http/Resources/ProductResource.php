<?php

namespace App\Http\Resources;

use App\Helpers\ImageHelper;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $user = $request->user();
        $canSeeCost = $user && $user->role === 'super_admin';

        return [
            'id' => $this->id,
            'name' => $this->name,
            'sku' => $this->sku,
            'barcode' => $this->barcode,
            'description' => $this->description,
            'short_description' => $this->short_description,
            'store_type' => $this->whenLoaded('storeType', fn() => new StoreTypeResource($this->storeType)),
            'store_type_id' => $this->store_type_id,
            'main_category' => $this->whenLoaded('mainCategory', fn() => new DepartmentResource($this->mainCategory)),
            'main_category_id' => $this->main_category_id,
            'sub_category' => $this->whenLoaded('subCategory', fn() => new DepartmentResource($this->subCategory)),
            'sub_category_id' => $this->sub_category_id,
            'brand' => $this->whenLoaded('brand', fn() => new BrandResource($this->brand)),
            'brand_id' => $this->brand_id,
            'model' => $this->model,
            'cost' => $canSeeCost ? $this->cost : null,
            'wholesale_price' => $this->wholesale_price,
            'wholesale_price_includes_tax' => $this->wholesale_price_includes_tax,
            'wholesale_tax_rate' => $this->wholesale_tax_rate,
            'store_cost_price' => $this->store_cost_price,
            'branch_price' => $this->branch_price,
            'compare_price' => $this->compare_price,
            'discount' => $this->discount,
            'discount_type' => $this->discount_type,
            'discount_start_date' => $this->discount_start_date?->format('Y-m-d'),
            'discount_end_date' => $this->discount_end_date?->format('Y-m-d'),
            'stock' => $this->stock,
            'min_stock' => $this->min_stock,
            'max_stock' => $this->max_stock,
            'main_store_stock' => $this->main_store_stock,
            'suppliers_stock' => $this->suppliers_stock,
            'weight' => $this->weight,
            'dimensions' => $this->dimensions,
            'unit' => $this->unit,
            'enabled' => $this->enabled,
            'availability' => $this->availability,
            'product_status' => $this->product_status,
            'unavailable_reason' => $this->unavailable_reason,
            'digital' => $this->digital,
            'downloadable' => $this->downloadable,
            'requires_shipping' => $this->requires_shipping,
            'seo_title' => $this->seo_title,
            'seo_description' => $this->seo_description,
            'seo_keywords' => $this->seo_keywords,
            'meta_keywords' => $this->meta_keywords,
            'meta_tag_keywords' => $this->meta_tag_keywords,
            'meta_tags' => $this->meta_tags,
            'tags' => $this->tags,
            'keywords' => $this->keywords,
            'main_image' => ImageHelper::getImageUrl($this->main_image),
            'images' => ImageHelper::processImageArray($this->images),
            'videos' => $this->videos,
            'documents' => $this->documents,
            'shipping_class' => $this->shipping_class,
            'shipping_weight' => $this->shipping_weight,
            'shipping_dimensions' => $this->shipping_dimensions,
            'free_shipping' => $this->free_shipping,
            'shipping_cost' => $this->shipping_cost,
            'tax_class' => $this->tax_class,
            'tax_rate' => $this->tax_rate,
            'taxable' => $this->taxable,
            'requires_approval' => $this->requires_approval,
            'approval_status' => $this->approval_status,
            'custom_fields' => $this->custom_fields,
            'variants' => $this->variants,
            'attributes' => $this->attributes,
            'product_options' => $this->product_options,
            'specifications' => $this->specifications,
            'special_offers' => $this->special_offers,
            'bundle_offers' => $this->bundle_offers,
            'cross_sell_products' => $this->cross_sell_products,
            'up_sell_products' => $this->up_sell_products,
            'reward_points' => $this->reward_points,
            'loyalty_program' => $this->loyalty_program,
            'loyalty_multiplier' => $this->loyalty_multiplier,
            'warranty' => $this->warranty,
            'warranty_period' => $this->warranty_period,
            'warranty_type' => $this->warranty_type,
            'customer_categories' => $this->customer_categories,
            'image_properties' => $this->image_properties,
            'status' => $this->status,
            'reviews' => $this->reviews->where('status', 'approved')->values()->map(function ($review) {
                return [
                    'id' => $review->id,
                    'user' => $review->customer_name ?? 'Guest',
                    'rating' => (int)$review->rating,
                    'comment' => $review->comment,
                    'date' => $review->created_at ? $review->created_at->toIso8601String() : null,
                    'verified' => !!$review->user_id,
                ];
            }),
            'reviews_count' => $this->reviews->where('status', 'approved')->count(),
            'rating' => round($this->reviews->where('status', 'approved')->avg('rating'), 1) ?? 0,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
