<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateStoreTypeRequest extends FormRequest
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
        $storeTypeId = $this->route('store_type');

        return [
            'name' => 'sometimes|required|string|max:255',
            'name_en' => 'nullable|string|max:255',
            'code' => ['sometimes', 'required', 'string', 'max:255', Rule::unique('store_types', 'code')->ignore($storeTypeId)],
            'description' => 'nullable|string',
            'description_en' => 'nullable|string',
            'enabled' => 'boolean',
            'sort_order' => 'nullable|integer',
        ];
    }
}
