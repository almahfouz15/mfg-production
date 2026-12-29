<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreIbcRequest;
use App\Http\Requests\UpdateIbcStatusRequest;
use App\Http\Resources\IbcResource;
use App\Models\Ibc;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class IbcController extends Controller
{
    /**
     * GMP lifecycle state machine for the IBC fleet.
     *
     * @var array<string, list<string>>
     */
    private const TRANSITIONS = [
        'Available' => ['Reserved'],
        'Reserved' => ['In Use', 'Available'],
        'In Use' => ['Cleaning'],
        'Cleaning' => ['Available'],
    ];

    /**
     * Statuses that mean the container is committed to production and must not be deleted.
     *
     * @var list<string>
     */
    private const NON_REMOVABLE = ['Reserved', 'In Use', 'Cleaning'];

    private const SIZES = ['50L', '100L', '150L', '300L', '500L', '1000L', '1500L'];

    /**
     * Display the IBC fleet list.
     */
    public function index(): Response
    {
        return Inertia::render('Ibcs/Index', [
            'ibcs' => IbcResource::collection(Ibc::all())->resolve(),
            'suggestedIds' => $this->suggestedIdsPerSize(),
        ]);
    }

    /**
     * Display a single IBC with full lifecycle history.
     */
    public function show(string $id): Response
    {
        $ibc = Ibc::with(['timelineEvents', 'cleaningLogs', 'assignmentLogs'])
            ->findOrFail($id);

        return Inertia::render('Ibcs/Show', [
            'ibc' => (new IbcResource($ibc))->resolve(),
            'allowedStatuses' => self::TRANSITIONS[$ibc->status] ?? [],
        ]);
    }

    /**
     * Register a new IBC container. The operator supplies a short ID (e.g. "IBC-010")
     * and a size; the system stores the composite key "IBC-010-500L" so the same
     * number can be reused across different capacities. The IBC name is derived
     * from the capacity (e.g. "SS 1000 IBC").
     */
    public function store(StoreIbcRequest $request)
    {
        $shortId = strtoupper($request->validated('id'));
        $size = $request->validated('size');
        $fullId = "{$shortId}-{$size}";
        $name = $this->nameForSize($size);
        $location = $request->validated('current_location') ?: 'IBC Clean Staging Rack 01';
        $compatGroup = $request->validated('compatibility_group') ?: 'Standard Solid Oral (SS-316L)';
        $now = now()->format('Y-m-d H:i');

        $ibc = DB::transaction(function () use ($fullId, $size, $name, $location, $compatGroup, $now) {
            $ibc = Ibc::create([
                'id' => $fullId,
                'ibc_code' => $fullId,
                'name' => $name,
                'size' => $size,
                'status' => 'Available',
                'current_location' => $location,
                'current_section' => 'IBC Staging',
                'assigned_batch_id' => null,
                'assigned_batch_code' => null,
                'assigned_product_name' => null,
                'compatibility_group' => $compatGroup,
                'compatible_product_types' => $this->compatibleTypesFor($compatGroup),
                'last_cleaning_at' => $now,
                'cleaning_started_at' => null,
                'cleaning_duration_minutes' => 90,
                'cleaning_remaining_minutes' => null,
                'next_available_time' => 'Ready Now',
                'post_compression_clean_required' => true,
            ]);

            $ibc->timelineEvents()->create([
                'id' => uniqid("{$fullId}-TL-"),
                'timestamp' => $now,
                'status' => 'Available',
                'location' => $ibc->current_location,
                'notes' => 'IBC registered and validated under GMP; released to clean staging.',
                'operator' => 'System',
            ]);

            return $ibc;
        });

        return back()->with('success', "IBC {$ibc->ibc_code} registered successfully.");
    }

    /**
     * Advance an IBC through its GMP lifecycle.
     */
    public function updateStatus(UpdateIbcStatusRequest $request, string $id)
    {
        $ibc = Ibc::findOrFail($id);
        $target = $request->validated('status');
        $previous = $ibc->status;

        if (! in_array($target, self::TRANSITIONS[$previous] ?? [], true)) {
            return back()->with('error', "Illegal transition: {$previous} → {$target}.");
        }

        $now = now()->format('Y-m-d H:i');

        DB::transaction(function () use ($ibc, $target, $previous, $request, $now) {
            if ($target === 'Reserved' || $target === 'In Use') {
                $batchCode = $request->validated('assigned_batch_code');
                $productName = $request->validated('assigned_product_name');

                $ibc->update([
                    'status' => $target,
                    'current_location' => $target === 'Reserved'
                        ? 'Granulation Staging Zone'
                        : 'Granulation Bay 01 (RMG-01)',
                    'current_section' => 'granulation',
                    'assigned_batch_id' => $batchCode,
                    'assigned_batch_code' => $batchCode,
                    'assigned_product_name' => $productName,
                    'cleaning_started_at' => null,
                    'cleaning_remaining_minutes' => null,
                    'next_available_time' => 'After Compression + 90m Clean',
                ]);

                if ($batchCode) {
                    $ibc->assignmentLogs()->create([
                        'id' => uniqid("{$ibc->id}-ASN-"),
                        'batch_code' => $batchCode,
                        'product_name' => $productName ?? 'Unspecified product',
                        'assigned_at' => $now,
                        'released_at' => null,
                        'stages_covered' => 'Granulation → Blending → Compression',
                    ]);
                }

                $this->logTimeline(
                    $ibc,
                    $target,
                    $ibc->fresh()->current_location,
                    $target === 'Reserved'
                        ? "Reserved for {$batchCode} ahead of granulation start."
                        : "Docked at granulation for {$batchCode}; IBC stays with the batch through blending and compression.",
                    $batchCode
                );
            }

            if ($target === 'Cleaning') {
                $ibc->update([
                    'status' => 'Cleaning',
                    'current_location' => 'IBC Wash Bay 01 (Post-Compression CIP)',
                    'current_section' => 'IBC Wash Bay',
                    'cleaning_started_at' => $now,
                    'cleaning_duration_minutes' => 90,
                    'cleaning_remaining_minutes' => 90,
                    'next_available_time' => 'In 90 min (90m cycle)',
                ]);

                $ibc->cleaningLogs()->create([
                    'id' => uniqid("{$ibc->id}-CLN-"),
                    'started_at' => $now,
                    'completed_at' => null,
                    'duration_minutes' => 90,
                    'previous_batch_code' => $ibc->assigned_batch_code,
                    'previous_product_name' => $ibc->assigned_product_name,
                    'cleaning_method' => 'CIP Automated Wash',
                    'result' => 'In Progress',
                ]);

                $this->logTimeline(
                    $ibc,
                    'Cleaning',
                    'IBC Wash Bay 01 (Post-Compression CIP)',
                    'Docked at CIP Wash Bay immediately after compression discharge; mandatory 90-minute wash cycle started.',
                    $ibc->assigned_batch_code
                );
            }

            if ($target === 'Available') {
                $wasCleaning = $previous === 'Cleaning';

                $ibc->update([
                    'status' => 'Available',
                    'current_location' => 'IBC Clean Staging Rack 01',
                    'current_section' => 'IBC Staging',
                    'assigned_batch_id' => null,
                    'assigned_batch_code' => null,
                    'assigned_product_name' => null,
                    'cleaning_started_at' => null,
                    'cleaning_remaining_minutes' => null,
                    'next_available_time' => 'Ready Now',
                    'last_cleaning_at' => $wasCleaning ? $now : $ibc->last_cleaning_at,
                ]);

                if ($wasCleaning) {
                    $ibc->cleaningLogs()
                        ->where('result', 'In Progress')
                        ->latest('started_at')
                        ->first()
                        ?->update([
                            'completed_at' => $now,
                            'result' => 'Completed',
                        ]);

                    $ibc->assignmentLogs()
                        ->whereNull('released_at')
                        ->update(['released_at' => $now]);
                }

                $this->logTimeline(
                    $ibc,
                    'Available',
                    'IBC Clean Staging Rack 01',
                    $wasCleaning
                        ? 'Completed 90-minute CIP wash cycle; IBC released to Clean Staging.'
                        : 'Assignment released early; IBC returned to clean staging and available for the next batch.'
                );
            }
        });

        return back()->with('success', "IBC {$ibc->ibc_code} moved from {$previous} to {$target}.");
    }

    /**
     * Remove an IBC from the fleet. Blocked while it is committed to production.
     */
    public function destroy(string $id)
    {
        $ibc = Ibc::findOrFail($id);

        if (in_array($ibc->status, self::NON_REMOVABLE, true) || $ibc->assigned_batch_code) {
            return redirect('/ibcs')->with(
                'error',
                "IBC {$ibc->ibc_code} is {$ibc->status} and cannot be removed. Release it to Available first."
            );
        }

        $code = $ibc->ibc_code;

        DB::transaction(fn () => $ibc->delete());

        return redirect('/ibcs')->with('success', "IBC {$code} removed from the fleet.");
    }

    /**
     * For each capacity size, find the next unused IBC-NNN number.
     * Returns e.g. ['50L' => 'IBC-018', '100L' => 'IBC-018', ...].
     *
     * @return array<string, string>
     */
    private function suggestedIdsPerSize(): array
    {
        $suggestions = [];

        foreach (self::SIZES as $size) {
            $n = 1;
            do {
                $candidate = sprintf('IBC-%03d-%s', $n, $size);
                $n++;
            } while (Ibc::where('id', $candidate)->exists());

            // Return just the short form for the form field
            $suggestions[$size] = sprintf('IBC-%03d', $n - 1);
        }

        return $suggestions;
    }

    private function logTimeline(Ibc $ibc, string $status, string $location, string $notes, ?string $batchCode = null): void
    {
        $ibc->timelineEvents()->create([
            'id' => uniqid("{$ibc->id}-TL-"),
            'timestamp' => now()->format('Y-m-d H:i'),
            'status' => $status,
            'location' => $location,
            'batch_code' => $batchCode,
            'notes' => $notes,
            'operator' => 'System',
        ]);
    }

    /**
     * Derive the container name from its capacity: 1000L → "SS 1000 IBC".
     */
    private function nameForSize(string $size): string
    {
        return 'SS '.str_replace('L', '', $size).' IBC';
    }

    /**
     * @return list<string>
     */
    private function compatibleTypesFor(string $group): array
    {
        return match ($group) {
            'Beta-Lactam Dedicated' => ['Amoxicillin PFS', 'Amoxicillin Caps'],
            'Cephalosporin Dedicated' => ['Cefixime PFS', 'Cefixime Tab'],
            'Macrolide Dedicated' => ['Azithromycin FC', 'Azithromycin PFS'],
            'High-Potency Containment' => ['Atorvastatin FC', 'Montelukast'],
            'Low-Moisture Dedicated' => ['Clopidogrel FC'],
            'Light-Protected Containment' => ['Montelukast', 'Montelukast Chewable'],
            default => ['Metformin', 'Paracetamol', 'Ibuprofen', 'Losartan', 'Ciprofloxacin'],
        };
    }
}
