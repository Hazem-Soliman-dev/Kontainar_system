<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateBrandRequest extends FormRequest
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
            'name' => 'sometimes|required|string|max:255',
            'name_en' => 'nullable|string|max:255',
            'logo' => [
                'nullable',
                function ($attribute, $value, $fail) {
                    // If it's a file upload
                    if (request()->hasFile($attribute)) {
                        $file = request()->file($attribute);
                        if (!in_array(strtolower($file->getClientOriginalExtension()), ['jpeg', 'jpg', 'png', 'gif', 'webp'])) {
                            $fail('الصورة يجب أن تكون من نوع: jpeg, jpg, png, gif, webp');
                        }
                        if ($file->getSize() > 5120 * 1024) {
                            $fail('حجم الصورة يجب أن يكون أقل من 5MB');
                        }
                    }
                    // If it's a string (base64 or URL), validate it
                    elseif (is_string($value) && !empty($value)) {
                        // Accept URLs
                        if (filter_var($value, FILTER_VALIDATE_URL)) {
                            return;
                        }
                        // Accept base64
                        if (!preg_match('/^data:image\/(jpeg|jpg|png|gif|webp);base64,/', $value)) {
                            // Allow plain base64 strings too
                            if (!base64_decode($value, true)) {
                                $fail('صيغة الصورة غير صحيحة');
                            }
                        }
                    }
                },
            ],
            'enabled' => ['nullable', function ($attribute, $value, $fail) {
                if (!is_bool($value) && !in_array($value, ['0', '1', 'true', 'false', 0, 1], true)) {
                    $fail('The ' . $attribute . ' must be a boolean value.');
                }
            }],
            'sort_order' => 'nullable|integer',
        ];
    }
}
