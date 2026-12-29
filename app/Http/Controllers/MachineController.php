<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMachineRequest;
use App\Http\Resources\MachineResource;
use App\Models\Machine;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class MachineController extends Controller
{
    /**
     * Display the machine registry list.
     */
    public function index(): Response
    {
        return Inertia::render('Machines/Index', [
            'machines' => MachineResource::collection(Machine::all())->resolve(),
            'suggestedIds' => $this->suggestedIdsPerSection(),
        ]);
    }

    /**
     * Register a new machine. The operator supplies a short ID (e.g. "MCH-CMP-09")
     * and a production section; the system stores the composite key
     * "MCH-CMP-09-compression" so the same number can be reused across sections.
     */
    public function store(StoreMachineRequest $request)
    {
        $shortId = strtoupper((string) $request->validated('id'));
        $section = (string) $request->validated('section');
        $fullId = "{$shortId}-{$section}";

        $machine = DB::transaction(function () use ($fullId, $shortId, $section, $request) {
            return Machine::create([
                'id' => $fullId,
                'machine_code' => $fullId,
                'name' => (string) $request->validated('name'),
                'section' => $section,
                'sub_type' => Machine::SECTION_DEFAULT_SUBTYPES[$section] ?? 'General Equipment',
                'status' => 'Idle',
                'capacity_label' => $request->validated('capacity') ?: 'Not rated',
                'qualified_product_ids' => [],
                'current_batch_id' => null,
                'current_batch_code' => null,
                'current_product_name' => null,
                'utilization_pct' => 0,
                'last_maintenance_date' => now()->format('Y-m-d'),
                'next_maintenance_date' => now()->addDays(30)->format('Y-m-d'),
            ]);
        });

        return back()->with('success', "Machine {$machine->machine_code} registered successfully.");
    }

    /**
     * For each production section, find the next unused MCH-XXX-NN number.
     * Returns e.g. ['compression' => 'MCH-CMP-09', 'coating' => 'MCH-COT-06', ...].
     *
     * @return array<string, string>
     */
    private function suggestedIdsPerSection(): array
    {
        $suggestions = [];

        foreach (Machine::SECTION_PREFIXES as $section => $prefix) {
            $pattern = "/^MCH-{$prefix}-(\\d+)/";
            $max = 0;

            foreach (Machine::query()->pluck('id') as $id) {
                if (preg_match($pattern, (string) $id, $matches) === 1) {
                    $max = max($max, (int) $matches[1]);
                }
            }

            $suggestions[$section] = sprintf('MCH-%s-%02d', $prefix, $max + 1);
        }

        return $suggestions;
    }
}
