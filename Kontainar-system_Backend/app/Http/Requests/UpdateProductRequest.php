<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProductRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $productId = $this->route('product');

        return [
            'name' => 'sometimes|array',
            'name.ar' => 'required_without:name.en|string|max:255',
            'name.en' => 'required_without:name.ar|string|max:255',
            'sku' => ['sometimes', 'string', 'max:255', Rule::unique('products', 'sku')->ignore($productId)],
            'barcode' => ['nullable', 'string', 'max:255', Rule::unique('products', 'barcode')->ignore($productId)],
            'description' => 'nullable|array',
            'short_description' => 'nullable|array',
            'store_type_id' => 'nullable|integer|exists:store_types,id',
            'main_category_id' => 'nullable|integer|exists:departments,id',
            'sub_category_id' => 'nullable|integer|exists:departments,id',
            'brand_id' => 'nullable|integer|exists:brands,id',
            'model' => 'nullable|string|max:255',
            'cost' => 'nullable|numeric|min:0',
            'wholesale_price' => 'nullable|numeric|min:0',
            'store_cost_price' => 'nullable|numeric|min:0',
            'branch_price' => 'nullable|numeric|min:0',
            'stock' => 'nullable|integer|min:0',
            'min_stock' => 'nullable|integer|min:0',
            'max_stock' => 'nullable|integer|min:0',
            'main_store_stock' => 'nullable|integer|min:0',
            'suppliers_stock' => 'nullable|integer|min:0',
            'weight' => 'nullable|numeric|min:0',
            'dimensions' => 'nullable|array',
            'unit' => 'nullable|string|max:50',
            'enabled' => 'boolean',
            'featured' => 'boolean',
            'availability' => 'nullable|string|max:50',
            'product_status' => 'nullable|string|max:50',
            'unavailable_reason' => 'nullable|string|max:255',
            'digital' => 'boolean',
            'downloadable' => 'boolean',
            'requires_shipping' => 'boolean',
            'seo_title' => 'nullable|array',
            'seo_description' => 'nullable|array',
            'seo_keywords' => 'nullable|string',
            'meta_keywords' => 'nullable|string',
            'meta_tag_keywords' => 'nullable|string',
            'meta_tags' => 'nullable|array',
            'tags' => 'nullable|array',
            'keywords' => 'nullable|array',
            'main_image' => [
                'nullable',
                function ($attribute, $value, $fail) {
                    // If it's a file upload
                    if (request()->hasFile($attribute)) {
                        $file = request()->file($attribute);
                        if (!in_array($file->getClientOriginalExtension(), ['jpeg', 'jpg', 'png', 'gif', 'webp'])) {
                            $fail('الصورة يجب أن تكون من نوع: jpeg, jpg, png, gif, webp');
                        }
                        // Size validation removed
                    }
                    // If it's a string (base64), allow it (no max length for base64)
                    elseif (is_string($value) && !empty($value)) {
                        // Allow base64 strings
                    }
                },
            ],
            'images' => 'nullable|array',
            'images.*' => [
                'nullable',
                function ($attribute, $value, $fail) {
                    // If it's a file upload
                    if (request()->hasFile($attribute)) {
                        $file = request()->file($attribute);
                        if (!in_array($file->getClientOriginalExtension(), ['jpeg', 'jpg', 'png', 'gif', 'webp'])) {
                            $fail('الصورة يجب أن تكون من نوع: jpeg, jpg, png, gif, webp');
                        }
                        // Size validation removed
                    }
                    // If it's a string (base64 or URL), allow it
                    elseif (is_string($value) && !empty($value)) {
                        // Allow strings
                    }
                },
            ],
            'videos' => 'nullable|array',
            'documents' => 'nullable|array',
            'shipping_class' => 'nullable|string|max:255',
            'shipping_weight' => 'nullable|numeric|min:0',
            'shipping_dimensions' => 'nullable|array',
            'free_shipping' => 'boolean',
            'shipping_cost' => 'nullable|numeric|min:0',
            'tax_class' => 'nullable|string|max:255',
            'tax_rate' => 'nullable|numeric|min:0',
            'taxable' => 'boolean',
            'requires_approval' => 'boolean',
            'approval_status' => 'nullable|string|max:50',
            'custom_fields' => 'nullable|array',
            'variants' => 'nullable|array',
            'attributes' => 'nullable|array',
            'product_options' => 'nullable|array',
            'specifications' => 'nullable|array',
            'special_offers' => 'nullable|array',
            'bundle_offers' => 'nullable|array',
            'cross_sell_products' => 'nullable|array',
            'up_sell_products' => 'nullable|array',
            'reward_points' => 'nullable|integer|min:0',
            'loyalty_program' => 'boolean',
            'loyalty_multiplier' => 'nullable|numeric|min:0',
            'warranty' => 'nullable|string',
            'warranty_period' => 'nullable|string|max:255',
            'warranty_type' => 'nullable|string|max:255',
            'customer_categories' => 'nullable|array',
            'image_properties' => 'nullable|array',
            'status' => 'in:draft,active,inactive',
            'wholesale_price_includes_tax' => 'boolean',
            'wholesale_tax_rate' => 'nullable|numeric|min:0',
            'discount' => 'nullable|numeric|min:0',
            'discount_type' => 'nullable|string|max:50',
            'discount_start_date' => 'nullable|date',
            'discount_end_date' => 'nullable|date',
        ];
    }

    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        // تحويل IDs الفارغة إلى null
        $this->merge([
            'store_type_id' => $this->store_type_id === '' || $this->store_type_id === '0' ? null : $this->store_type_id,
            'main_category_id' => $this->main_category_id === '' || $this->main_category_id === '0' ? null : $this->main_category_id,
            'sub_category_id' => $this->sub_category_id === '' || $this->sub_category_id === '0' ? null : $this->sub_category_id,
            'brand_id' => $this->brand_id === '' || $this->brand_id === '0' ? null : $this->brand_id,
        ]);

        // تحويل main_image الفارغ إلى null
        if ($this->has('main_image') && ($this->main_image === '' || empty($this->main_image))) {
            $this->merge(['main_image' => null]);
        }

        // تحويل الحقول boolean الفارغة إلى false
        $booleanFields = [
            'enabled',
            'featured',
            'digital',
            'downloadable',
            'requires_shipping',
            'free_shipping',
            'taxable',
            'requires_approval',
            'loyalty_program',
            'wholesale_price_includes_tax'
        ];
        foreach ($booleanFields as $field) {
            if ($this->has($field) && $this->$field === null) {
                $this->merge([$field => false]);
            }
        }

        // التأكد من أن name.en و name.ar strings
        if ($this->has('name') && is_array($this->name)) {
            $name = $this->name;
            $this->merge([
                'name' => [
                    'ar' => isset($name['ar']) ? (string) $name['ar'] : '',
                    'en' => isset($name['en']) ? (string) $name['en'] : '',
                ],
            ]);
        }
    }

    /**
     * Get custom messages for validator errors.
     */
    public function messages(): array
    {
        return [
            'name.array' => 'اسم المنتج يجب أن يكون مصفوفة',
            'name.ar.required_without' => 'اسم المنتج بالعربية مطلوب إذا لم يتم إدخال الاسم بالإنجليزية',
            'name.en.required_without' => 'اسم المنتج بالإنجليزية مطلوب إذا لم يتم إدخال الاسم بالعربية',
            'name.ar.string' => 'اسم المنتج بالعربية يجب أن يكون نص',
            'name.en.string' => 'اسم المنتج بالإنجليزية يجب أن يكون نص',
            'store_type_id.exists' => 'نوع المتجر المحدد غير موجود',
            'main_category_id.exists' => 'القسم الرئيسي المحدد غير موجود',
            'sub_category_id.exists' => 'القسم الفرعي المحدد غير موجود',
            'brand_id.exists' => 'العلامة التجارية المحددة غير موجودة',
        ];
    }
}
