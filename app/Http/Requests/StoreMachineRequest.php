<?php

namespace App\Http\Requests;

use App\Models\Machine;
use Illuminate\Foundation\Http\FormRequest;

class StoreMachineRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Normalise the operator-typed Machine ID.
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
                'regex:/^MCH-[A-Z0-9][A-Z0-9-]{1,20}$/i',
                // The stored key is the composite "<ID>-<SECTION>", so uniqueness is
                // per production section: MCH-CMP-09-compression and
                // MCH-CMP-09-coating may coexist.
                function (string $attribute, mixed $value, callable $fail): void {
                    $section = (string) $this->input('section');

                    if ($section === '' || ! is_string($value)) {
                        return;
                    }

                    $composite = "{$value}-{$section}";

                    // Seeded machines keep their legacy short key (e.g. "MCH-CMP-01"),
                    // while newly registered machines use the full composite key.
                    // Both forms are scoped to the section so the same ID may be
                    // reused in a different section.
                    $exists = Machine::where('section', $section)
                        ->where(function ($query) use ($composite, $value) {
                            $query->where('id', $composite)->orWhere('id', $value);
                        })
                        ->exists();

                    if ($exists) {
                        $label = Machine::SECTION_LABELS[$section] ?? $section;

                        $fail("Machine {$value} already exists in the {$label} section. Pick another ID or a different section.");
                    }
                },
            ],
            'section' => ['required', 'string', 'in:'.implode(',', array_keys(Machine::SECTION_LABELS))],
            'name' => ['required', 'string', 'max:120'],
            'capacity' => ['nullable', 'string', 'max:60'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'id.regex' => 'The Machine ID must look like MCH-CMP-09 (letters or digits after MCH-).',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'id' => 'Machine ID',
            'section' => 'Production Section',
            'name' => 'Machine Name',
            'capacity' => 'Rated Capacity',
        ];
    }
}
