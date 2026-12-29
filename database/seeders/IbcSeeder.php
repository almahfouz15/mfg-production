<?php

namespace Database\Seeders;

use App\Models\Ibc;
use App\Models\IbcAssignmentLog;
use App\Models\IbcCleaningLog;
use App\Models\IbcTimelineEvent;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class IbcSeeder extends Seeder
{
    /**
     * Seed 120 GMP stainless-steel IBCs with per-size numbering.
     * Each size gets its own counter: IBC-001-50L, IBC-001-100L, etc.
     * The same number (e.g. 010) can appear at every capacity.
     */
    public function run(): void
    {
        DB::transaction(function () {
            IbcAssignmentLog::query()->delete();
            IbcCleaningLog::query()->delete();
            IbcTimelineEvent::query()->delete();
            Ibc::query()->delete();

            $sizes = ['50L', '100L', '150L', '300L', '500L', '1000L', '1500L'];

            $compatGroups = [
                'Standard Solid Oral (SS-316L)',
                'Beta-Lactam Dedicated',
                'Cephalosporin Dedicated',
                'High-Potency Containment',
                'Macrolide Dedicated',
            ];

            $activePairs = [
                ['batchCode' => 'B-2026-1178', 'productName' => 'Paracetamol 500mg', 'section' => 'granulation', 'location' => 'Granulation Bay 01 (RMG-01)'],
                ['batchCode' => 'B-2026-1179', 'productName' => 'Azithromycin 500mg FC', 'section' => 'granulation', 'location' => 'Granulation Bay 02 (RMG-02)'],
                ['batchCode' => 'B-2026-1180', 'productName' => 'Cefixime PFS 100mg', 'section' => 'granulation', 'location' => 'Granulation Bay 03 (FBD-03)'],
                ['batchCode' => 'B-2026-1181', 'productName' => 'Clopidogrel 75mg', 'section' => 'granulation', 'location' => 'Dry Granulation Bay 05'],
                ['batchCode' => 'B-2026-1171', 'productName' => 'Metformin HCl 850mg', 'section' => 'blending', 'location' => 'Blending Suite 01 (BIN-01)'],
                ['batchCode' => 'B-2026-1172', 'productName' => 'Losartan 50mg FC', 'section' => 'blending', 'location' => 'Blending Suite 02 (BIN-02)'],
                ['batchCode' => 'B-2026-1173', 'productName' => 'Ibuprofen 400mg', 'section' => 'blending', 'location' => 'Blending Suite 03 (OCT-03)'],
                ['batchCode' => 'B-2026-1174', 'productName' => 'Montelukast 10mg', 'section' => 'blending', 'location' => 'Blending Suite 05 (BIN-05)'],
                ['batchCode' => 'B-2026-1164', 'productName' => 'Metformin HCl 500mg', 'section' => 'compression', 'location' => 'Compression Suite 01 (FET-01)'],
                ['batchCode' => 'B-2026-1165', 'productName' => 'Paracetamol 500mg', 'section' => 'compression', 'location' => 'Compression Suite 02 (FET-02)'],
                ['batchCode' => 'B-2026-1166', 'productName' => 'Amlodipine 5mg', 'section' => 'compression', 'location' => 'Compression Suite 03 (KIL-03)'],
                ['batchCode' => 'B-2026-1167', 'productName' => 'Ciprofloxacin 500mg', 'section' => 'compression', 'location' => 'Compression Suite 05 (CAD-05)'],
                ['batchCode' => 'B-2026-1168', 'productName' => 'Ibuprofen 400mg', 'section' => 'compression', 'location' => 'Compression Suite 06 (FET-06)'],
            ];

            // Track per-size counters
            $sizeCounters = array_fill_keys($sizes, 0);

            for ($idx = 0; $idx < 120; $idx++) {
                $size = $sizes[$idx % count($sizes)];
                $sizeCounters[$size]++;
                $num = $sizeCounters[$size];

                // Per-size ID: IBC-001-50L, IBC-001-100L, IBC-002-50L, ...
                $id = sprintf('IBC-%03d-%s', $num, $size);
                $compat = $compatGroups[$idx % count($compatGroups)];

                // Deterministic status distribution
                $status = match (true) {
                    $idx < 34 => 'In Use',
                    $idx < 46 => 'Reserved',
                    $idx < 60 => 'Cleaning',
                    default => 'Available',
                };

                $pair = $activePairs[$idx % count($activePairs)];
                $isCleaning = $status === 'Cleaning';
                $remainingMins = $isCleaning ? 15 + (($idx * 13) % 72) : null;

                $location = match ($status) {
                    'Available' => sprintf('IBC Clean Staging Rack %02d', ($idx % 8) + 1),
                    'Cleaning' => sprintf('IBC Wash Bay %02d (Post-Compression CIP)', ($idx % 4) + 1),
                    'Reserved' => 'Granulation Staging Zone',
                    default => $pair['location'],
                };

                $currentSection = match ($status) {
                    'Cleaning' => 'IBC Wash Bay',
                    'Available' => 'IBC Staging',
                    'Reserved' => 'granulation',
                    default => $pair['section'],
                };

                $assignedBatchCode = in_array($status, ['In Use', 'Reserved'], true) ? $pair['batchCode'] : null;
                $assignedProductName = in_array($status, ['In Use', 'Reserved'], true) ? $pair['productName'] : null;

                $nextAvailableTime = match ($status) {
                    'Available' => 'Ready Now',
                    'Cleaning' => "In {$remainingMins} min (90m cycle)",
                    default => 'After Compression + 90m Clean',
                };

                $compatibleTypes = match ($compat) {
                    'Beta-Lactam Dedicated' => ['Amoxicillin PFS', 'Amoxicillin Caps'],
                    'High-Potency Containment' => ['Atorvastatin FC', 'Montelukast'],
                    default => ['Metformin', 'Paracetamol', 'Ibuprofen', 'Losartan', 'Ciprofloxacin'],
                };

                $lastCleaningAt = sprintf(
                    '2026-12-%02d %02d:30',
                    15 + ($idx % 3),
                    7 + ($idx % 12),
                );

                $timelineNotes = match (true) {
                    $isCleaning => 'Docked at CIP Wash Bay immediately after Compression discharge; mandatory 90-minute wash cycle active.',
                    $status === 'In Use' => "Assigned to {$assignedBatchCode} (Granulation → Blending → Compression continuous IBC assignment).",
                    $status === 'Available' => '90-minute post-compression cleaning cycle completed; released to Clean Staging.',
                    default => "Status updated to {$status}.",
                };

                $operator = $idx % 2 === 0 ? 'Md. Ashraful Alam' : 'Sharmin Akter';

                Ibc::create([
                    'id' => $id,
                    'ibc_code' => $id,
                    'name' => 'SS '.str_replace('L', '', $size).' IBC',
                    'size' => $size,
                    'status' => $status,
                    'current_location' => $location,
                    'current_section' => $currentSection,
                    'assigned_batch_id' => $assignedBatchCode,
                    'assigned_batch_code' => $assignedBatchCode,
                    'assigned_product_name' => $assignedProductName,
                    'compatibility_group' => $compat,
                    'compatible_product_types' => $compatibleTypes,
                    'last_cleaning_at' => $lastCleaningAt,
                    'cleaning_started_at' => $isCleaning ? '2026-12-18 15:40' : null,
                    'cleaning_duration_minutes' => 90,
                    'cleaning_remaining_minutes' => $remainingMins,
                    'next_available_time' => $nextAvailableTime,
                    'post_compression_clean_required' => true,
                ]);

                IbcTimelineEvent::insert([
                    [
                        'id' => "{$id}-TL-1",
                        'ibc_id' => $id,
                        'timestamp' => '2026-12-18 15:40',
                        'status' => $status,
                        'location' => $location,
                        'batch_code' => $assignedBatchCode,
                        'notes' => $timelineNotes,
                        'operator' => $operator,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ],
                    [
                        'id' => "{$id}-TL-2",
                        'ibc_id' => $id,
                        'timestamp' => '2026-12-18 09:15',
                        'status' => 'In Use',
                        'location' => 'Compression Suite',
                        'batch_code' => 'B-2026-1142',
                        'notes' => 'Completed compression discharge without cross-contamination events.',
                        'operator' => 'Sohel Rana',
                        'created_at' => now(),
                        'updated_at' => now(),
                    ],
                    [
                        'id' => "{$id}-TL-3",
                        'ibc_id' => $id,
                        'timestamp' => '2026-12-17 19:00',
                        'status' => 'Available',
                        'location' => 'IBC Clean Staging Rack',
                        'batch_code' => null,
                        'notes' => 'Post-cleaning cycle finished; container released to clean staging.',
                        'operator' => 'Sharmin Akter',
                        'created_at' => now(),
                        'updated_at' => now(),
                    ],
                ]);

                IbcCleaningLog::insert([
                    [
                        'id' => "{$id}-CLN-1",
                        'ibc_id' => $id,
                        'started_at' => '2026-12-17 17:10',
                        'completed_at' => '2026-12-17 18:40',
                        'duration_minutes' => 90,
                        'previous_batch_code' => 'B-2026-1118',
                        'previous_product_name' => 'Metformin HCl 500mg',
                        'cleaning_method' => 'CIP Automated Wash',
                        'result' => $isCleaning ? 'In Progress' : 'Completed',
                        'created_at' => now(),
                        'updated_at' => now(),
                    ],
                    [
                        'id' => "{$id}-CLN-2",
                        'ibc_id' => $id,
                        'started_at' => '2026-12-15 11:00',
                        'completed_at' => '2026-12-15 12:30',
                        'duration_minutes' => 90,
                        'previous_batch_code' => 'B-2026-1074',
                        'previous_product_name' => 'Paracetamol 500mg',
                        'cleaning_method' => 'CIP Automated Wash',
                        'result' => 'Completed',
                        'created_at' => now(),
                        'updated_at' => now(),
                    ],
                ]);

                IbcAssignmentLog::insert([
                    [
                        'id' => "{$id}-ASN-1",
                        'ibc_id' => $id,
                        'batch_code' => $assignedBatchCode ?? 'B-2026-1142',
                        'product_name' => $assignedProductName ?? 'Paracetamol 500mg',
                        'assigned_at' => '2026-12-18 06:30',
                        'released_at' => $status === 'Available' ? '2026-12-18 14:10' : null,
                        'stages_covered' => 'Granulation → Blending → Compression',
                        'created_at' => now(),
                        'updated_at' => now(),
                    ],
                    [
                        'id' => "{$id}-ASN-2",
                        'ibc_id' => $id,
                        'batch_code' => 'B-2026-1118',
                        'product_name' => 'Metformin HCl 500mg',
                        'assigned_at' => '2026-12-16 14:00',
                        'released_at' => '2026-12-17 17:00',
                        'stages_covered' => 'Granulation → Pre-Blend → Final Blend → Compression',
                        'created_at' => now(),
                        'updated_at' => now(),
                    ],
                ]);
            }
        });
    }
}
