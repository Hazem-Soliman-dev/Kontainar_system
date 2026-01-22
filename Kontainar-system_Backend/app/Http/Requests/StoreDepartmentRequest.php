<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreDepartmentRequest extends FormRequest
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
        return [
            'name' => 'required|string|max:255',
            'name_en' => 'nullable|string|max:255',
            'code' => 'nullable|string|max:255',
            'type' => 'required|in:main,sub',
            'parent_id' => 'nullable|exists:departments,id|required_if:type,sub',
            'store_type_id' => 'nullable|exists:store_types,id',
            'description' => 'nullable|string',
            'description_en' => 'nullable|string',
            'image' => [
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
                    // If it's a string (base64), validate it's a valid base64 image
                    elseif (is_string($value) && !empty($value)) {
                        if (!preg_match('/^data:image\/(jpeg|jpg|png|gif|webp);base64,/', $value)) {
                            // Allow plain base64 strings too
                            if (!base64_decode($value, true)) {
                                $fail('صيغة الصورة غير صحيحة');
                            }
                        }
                    }
                },
            ],
            'meta_keywords' => 'nullable|string',
            'seo_keywords' => 'nullable|string',
            'enabled' => ['nullable', function ($attribute, $value, $fail) {
                if (!is_bool($value) && !in_array($value, ['0', '1', 'true', 'false', 0, 1], true)) {
                    $fail('The ' . $attribute . ' must be a boolean value.');
                }
            }],
            'sort_order' => 'nullable|integer',
        ];
    }
}
