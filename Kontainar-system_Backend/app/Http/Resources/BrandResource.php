<?php

namespace App\Http\Resources;

use App\Helpers\ImageHelper;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BrandResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        // استخدام Helper لمعالجة الصور بشكل موحد مع المنتجات والأقسام
        $logoUrl = ImageHelper::getImageUrl($this->logo);

        return [
            'id' => $this->id,
            'name' => $this->name,
            'name_en' => $this->name_en,
            'logo' => $logoUrl,
            'enabled' => $this->enabled,
            'sort_order' => $this->sort_order,
            'created_at' => $this->created_at?->format('Y-m-d H:i:s'),
            'updated_at' => $this->updated_at?->format('Y-m-d H:i:s'),
        ];
    }
}
