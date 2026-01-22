<?php

namespace App\Http\Resources;

use App\Helpers\ImageHelper;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DepartmentResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        // Handle image URL - if it's a storage path, convert to full URL
        $imageUrl = ImageHelper::getImageUrl($this->image);
        if ($this->image) {
            \Illuminate\Support\Facades\Log::info('DepartmentResource: ID=' . $this->id . ' Original=' . $this->image . ' Generated=' . $imageUrl);
        }

        return [
            'id' => $this->id,
            'name' => $this->name,
            'name_en' => $this->name_en,
            'code' => $this->code,
            'type' => $this->type,
            'parent_id' => $this->parent_id,
            'parent' => $this->whenLoaded('parent', fn() => new DepartmentResource($this->parent)),
            'sub_departments' => $this->whenLoaded('subDepartments', fn() => DepartmentResource::collection($this->subDepartments)),
            'store_type_id' => $this->store_type_id,
            'store_type' => $this->whenLoaded('storeType', fn() => new StoreTypeResource($this->storeType)),
            'description' => $this->description,
            'description_en' => $this->description_en,
            'image' => $imageUrl,
            'meta_keywords' => $this->meta_keywords,
            'seo_keywords' => $this->seo_keywords,
            'enabled' => $this->enabled,
            'sort_order' => $this->sort_order,
            'created_at' => $this->created_at?->format('Y-m-d H:i:s'),
            'updated_at' => $this->updated_at?->format('Y-m-d H:i:s'),
        ];
    }
}
