<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateDepartmentRequest extends FormRequest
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
        // Get department ID from route parameter
        // Laravel apiResource uses the singular resource name as parameter
        // Get department ID safely (handle both route binding object, simple ID, and path fallback)
        $department = $this->route('department') ?? $this->route('id');
        $departmentId = $department instanceof \Illuminate\Database\Eloquent\Model ? $department->getKey() : $department;

        if (!$departmentId) {
            $departmentId = basename($this->path());
        }

        return [
            'name' => 'sometimes|required|string|max:255',
            'name_en' => 'nullable|string|max:255',
            'code' => [
                'nullable',
                'string',
                'max:255',
            ],
            'type' => 'sometimes|required|in:main,sub',
            'parent_id' => [
                'nullable',
                'exists:departments,id',
                function ($attribute, $value, $fail) use ($departmentId) {
                    // Prevent a department from being its own parent
                    if ($value && $value == $departmentId) {
                        $fail('القسم لا يمكن أن يكون أباً لنفسه.');
                    }
                },
            ],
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
            'sort_order' => 'nullable|integer|min:0',
        ];
    }
}
