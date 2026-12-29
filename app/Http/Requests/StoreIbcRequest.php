<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreIbcRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Normalise the operator-typed ID.
     */
    protected function prepareForValidation(): void
    {
        if ($this->filled('id')) {
            $this->merge(['id' => strtoupper(trim((string) $this->input('id')))]);
        }
    }

    /**
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'id' => [
                'required',
                'string',
                'max:24',
                'regex:/^IBC-[A-Z0-9]{2,10}$/i',
                // The stored key is the composite "<ID>-<SIZE>", so uniqueness is
                // per size: IBC-010-50L and IBC-010-500L may coexist.
                function (string $attribute, mixed $value, callable $fail): void {
                    $size = (string) $this->input('size');

                    if ($size === '' || ! is_string($value)) {
                        return;
                    }

                    $composite = "{$value}-{$size}";

                    if (\App\Models\Ibc::where('id', $composite)->exists()) {
                        $fail("IBC {$value} already exists at {$size}. Pick another number or another size.");
                    }
                },
            ],
            'size' => ['required', 'string', 'in:50L,100L,150L,300L,500L,1000L,1500L'],
            'current_location' => ['nullable', 'string', 'max:255'],
            'compatibility_group' => ['nullable', 'string', 'max:255'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'id.regex' => 'The IBC ID must look like IBC-010 (letters or digits after the dash).',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'id' => 'IBC ID',
        ];
    }
}
