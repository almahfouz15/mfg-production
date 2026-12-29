<?php

namespace Database\Seeders;

use App\Models\Machine;
use App\Models\MachineMaintenanceLog;
use App\Models\MachineScheduleSlot;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class MachineSeeder extends Seeder
{
    /**
     * Seed the 38 validated manufacturing machines across 6 production sections,
     * reproducing resources/js/data/machines.ts so the UI parity is exact.
     */
    public function run(): void
    {
        DB::transaction(function () {
            MachineScheduleSlot::query()->delete();
            MachineMaintenanceLog::query()->delete();
            Machine::query()->delete();

            $seeds = [
                // Dispensing (5)
                ['id' => 'MCH-DSP-01', 'code' => 'DSP-BTH-01', 'name' => 'Laminar Dispensing Booth 01', 'section' => 'dispensing', 'subType' => 'API Weighing Isolator', 'status' => 'Running', 'capacity' => '500 kg/shift', 'utilization' => 88, 'batch' => 'B-2026-1184', 'product' => 'Metformin HCl 500mg'],
                ['id' => 'MCH-DSP-02', 'code' => 'DSP-BTH-02', 'name' => 'Laminar Dispensing Booth 02', 'section' => 'dispensing', 'subType' => 'API Weighing Isolator', 'status' => 'Running', 'capacity' => '500 kg/shift', 'utilization' => 84, 'batch' => 'B-2026-1185', 'product' => 'Amoxicillin PFS 250mg'],
                ['id' => 'MCH-DSP-03', 'code' => 'DSP-BTH-03', 'name' => 'Excipient Dispensing Bay 03', 'section' => 'dispensing', 'subType' => 'Downflow Booth', 'status' => 'Idle', 'capacity' => '1,200 kg/shift', 'utilization' => 67],
                ['id' => 'MCH-DSP-04', 'code' => 'DSP-BTH-04', 'name' => 'High-Potency Isolator 04', 'section' => 'dispensing', 'subType' => 'OEB-4 Containment', 'status' => 'Running', 'capacity' => '250 kg/shift', 'utilization' => 91, 'batch' => 'B-2026-1186', 'product' => 'Atorvastatin 20mg FC'],
                ['id' => 'MCH-DSP-05', 'code' => 'DSP-BTH-05', 'name' => 'PFS Sugar & Excipient Bay 05', 'section' => 'dispensing', 'subType' => 'Cleanroom Booth', 'status' => 'Maintenance', 'capacity' => '1,000 kg/shift', 'utilization' => 45],

                // Granulation (8: 4 Wet, 4 Dry)
                ['id' => 'MCH-GRN-01', 'code' => 'GRN-RMG-01', 'name' => 'Rapid Mixer Granulator 600L', 'section' => 'granulation', 'subType' => 'Wet Granulation Line', 'status' => 'Running', 'capacity' => '600 L', 'utilization' => 93, 'batch' => 'B-2026-1178', 'product' => 'Paracetamol 500mg'],
                ['id' => 'MCH-GRN-02', 'code' => 'GRN-RMG-02', 'name' => 'Rapid Mixer Granulator 400L', 'section' => 'granulation', 'subType' => 'Wet Granulation Line', 'status' => 'Running', 'capacity' => '400 L', 'utilization' => 86, 'batch' => 'B-2026-1179', 'product' => 'Azithromycin 500mg FC'],
                ['id' => 'MCH-GRN-03', 'code' => 'GRN-FBD-03', 'name' => 'Fluid Bed Granulator-Dryer 03', 'section' => 'granulation', 'subType' => 'Wet Granulation Line', 'status' => 'Running', 'capacity' => '500 kg', 'utilization' => 89, 'batch' => 'B-2026-1180', 'product' => 'Cefixime PFS 100mg'],
                ['id' => 'MCH-GRN-04', 'code' => 'GRN-RMG-04', 'name' => 'Rapid Mixer Granulator 250L', 'section' => 'granulation', 'subType' => 'Wet Granulation Line', 'status' => 'Idle', 'capacity' => '250 L', 'utilization' => 62],
                ['id' => 'MCH-GRN-05', 'code' => 'GRN-RLC-05', 'name' => 'Roller Compactor Alexanderwerk 01', 'section' => 'granulation', 'subType' => 'Dry Granulation Line', 'status' => 'Running', 'capacity' => '350 kg/hr', 'utilization' => 82, 'batch' => 'B-2026-1181', 'product' => 'Clopidogrel 75mg'],
                ['id' => 'MCH-GRN-06', 'code' => 'GRN-RLC-06', 'name' => 'Roller Compactor Gerteis 02', 'section' => 'granulation', 'subType' => 'Dry Granulation Line', 'status' => 'Breakdown', 'capacity' => '400 kg/hr', 'utilization' => 38],
                ['id' => 'MCH-GRN-07', 'code' => 'GRN-RLC-07', 'name' => 'Dry Granulator FitzMill 03', 'section' => 'granulation', 'subType' => 'Dry Granulation Line', 'status' => 'Running', 'capacity' => '300 kg/hr', 'utilization' => 79, 'batch' => 'B-2026-1182', 'product' => 'Valsartan 160mg'],
                ['id' => 'MCH-GRN-08', 'code' => 'GRN-FBD-08', 'name' => 'Fluid Bed Processor Glatt 08', 'section' => 'granulation', 'subType' => 'Wet Granulation Line', 'status' => 'Idle', 'capacity' => '800 kg', 'utilization' => 71],

                // Blending (7)
                ['id' => 'MCH-BLD-01', 'code' => 'BLD-BIN-01', 'name' => 'IBC Bin Blender 1500L-A', 'section' => 'blending', 'subType' => 'IBC Tumbler Blender', 'status' => 'Running', 'capacity' => '1,500 L', 'utilization' => 90, 'batch' => 'B-2026-1171', 'product' => 'Metformin HCl 850mg'],
                ['id' => 'MCH-BLD-02', 'code' => 'BLD-BIN-02', 'name' => 'IBC Bin Blender 1000L-B', 'section' => 'blending', 'subType' => 'IBC Tumbler Blender', 'status' => 'Running', 'capacity' => '1,000 L', 'utilization' => 87, 'batch' => 'B-2026-1172', 'product' => 'Losartan 50mg FC'],
                ['id' => 'MCH-BLD-03', 'code' => 'BLD-OCT-03', 'name' => 'Octagonal Blender 1000L', 'section' => 'blending', 'subType' => 'Octagonal Blender', 'status' => 'Running', 'capacity' => '1,000 L', 'utilization' => 83, 'batch' => 'B-2026-1173', 'product' => 'Ibuprofen 400mg'],
                ['id' => 'MCH-BLD-04', 'code' => 'BLD-BIN-04', 'name' => 'IBC Bin Blender 500L-C', 'section' => 'blending', 'subType' => 'IBC Tumbler Blender', 'status' => 'Idle', 'capacity' => '500 L', 'utilization' => 64],
                ['id' => 'MCH-BLD-05', 'code' => 'BLD-BIN-05', 'name' => 'IBC Bin Blender 300L-D', 'section' => 'blending', 'subType' => 'IBC Tumbler Blender', 'status' => 'Running', 'capacity' => '300 L', 'utilization' => 85, 'batch' => 'B-2026-1174', 'product' => 'Montelukast 10mg'],
                ['id' => 'MCH-BLD-06', 'code' => 'BLD-DBL-06', 'name' => 'Double Cone Blender 600L', 'section' => 'blending', 'subType' => 'Double Cone Blender', 'status' => 'Maintenance', 'capacity' => '600 L', 'utilization' => 49],
                ['id' => 'MCH-BLD-07', 'code' => 'BLD-BIN-07', 'name' => 'IBC Bin Blender 150L-E', 'section' => 'blending', 'subType' => 'IBC Tumbler Blender', 'status' => 'Idle', 'capacity' => '150 L', 'utilization' => 58],

                // Compression (8)
                ['id' => 'MCH-CMP-01', 'code' => 'CMP-FET-01', 'name' => 'Fette 2090i Rotary Press 01', 'section' => 'compression', 'subType' => 'High-Speed Bilayer', 'status' => 'Running', 'capacity' => '360,000 tab/hr', 'utilization' => 95, 'batch' => 'B-2026-1164', 'product' => 'Metformin HCl 500mg'],
                ['id' => 'MCH-CMP-02', 'code' => 'CMP-FET-02', 'name' => 'Fette 1200i Rotary Press 02', 'section' => 'compression', 'subType' => 'High-Speed Single', 'status' => 'Running', 'capacity' => '240,000 tab/hr', 'utilization' => 91, 'batch' => 'B-2026-1165', 'product' => 'Paracetamol 500mg'],
                ['id' => 'MCH-CMP-03', 'code' => 'CMP-KIL-03', 'name' => 'Korsch XL400 Tablet Press 03', 'section' => 'compression', 'subType' => 'Rotary Tablet Press', 'status' => 'Running', 'capacity' => '280,000 tab/hr', 'utilization' => 88, 'batch' => 'B-2026-1166', 'product' => 'Amlodipine 5mg'],
                ['id' => 'MCH-CMP-04', 'code' => 'CMP-KIL-04', 'name' => 'Korsch XL200 Tablet Press 04', 'section' => 'compression', 'subType' => 'Rotary Tablet Press', 'status' => 'Breakdown', 'capacity' => '160,000 tab/hr', 'utilization' => 41],
                ['id' => 'MCH-CMP-05', 'code' => 'CMP-CAD-05', 'name' => 'Cadmach CMB4 Press 05', 'section' => 'compression', 'subType' => 'Double Rotary Press', 'status' => 'Running', 'capacity' => '210,000 tab/hr', 'utilization' => 84, 'batch' => 'B-2026-1167', 'product' => 'Ciprofloxacin 500mg'],
                ['id' => 'MCH-CMP-06', 'code' => 'CMP-FET-06', 'name' => 'Fette 3090i Rotary Press 06', 'section' => 'compression', 'subType' => 'Ultra High-Speed', 'status' => 'Running', 'capacity' => '450,000 tab/hr', 'utilization' => 92, 'batch' => 'B-2026-1168', 'product' => 'Ibuprofen 400mg'],
                ['id' => 'MCH-CMP-07', 'code' => 'CMP-IMA-07', 'name' => 'IMA Prexima 300 Press 07', 'section' => 'compression', 'subType' => 'Containment Press', 'status' => 'Idle', 'capacity' => '180,000 tab/hr', 'utilization' => 68],
                ['id' => 'MCH-CMP-08', 'code' => 'CMP-KIL-08', 'name' => 'Korsch XM12 Small-Batch 08', 'section' => 'compression', 'subType' => 'Low-Volume Press', 'status' => 'Idle', 'capacity' => '95,000 tab/hr', 'utilization' => 55],

                // Coating (5)
                ['id' => 'MCH-COT-01', 'code' => 'COT-GLD-01', 'name' => 'Glatt GC-1000 Auto Coater 01', 'section' => 'coating', 'subType' => 'Perforated Film Coater', 'status' => 'Running', 'capacity' => '450 kg/batch', 'utilization' => 89, 'batch' => 'B-2026-1158', 'product' => 'Atorvastatin 20mg FC'],
                ['id' => 'MCH-COT-02', 'code' => 'COT-OHT-02', 'name' => "O'Hara Labcoat M300 Coater 02", 'section' => 'coating', 'subType' => 'Perforated Film Coater', 'status' => 'Running', 'capacity' => '300 kg/batch', 'utilization' => 85, 'batch' => 'B-2026-1159', 'product' => 'Azithromycin 500mg FC'],
                ['id' => 'MCH-COT-03', 'code' => 'COT-ACG-03', 'name' => 'ACG SmartCoater 500 03', 'section' => 'coating', 'subType' => 'Aqueous/Solvent Coater', 'status' => 'Running', 'capacity' => '500 kg/batch', 'utilization' => 81, 'batch' => 'B-2026-1160', 'product' => 'Losartan 50mg FC'],
                ['id' => 'MCH-COT-04', 'code' => 'COT-SUG-04', 'name' => 'Sugar Coating Pan 600kg 04', 'section' => 'coating', 'subType' => 'Sugar Coating Pan', 'status' => 'Idle', 'capacity' => '600 kg/batch', 'utilization' => 54],
                ['id' => 'MCH-COT-05', 'code' => 'COT-ACG-05', 'name' => 'ACG SmartCoater 250 05', 'section' => 'coating', 'subType' => 'Perforated Film Coater', 'status' => 'Maintenance', 'capacity' => '250 kg/batch', 'utilization' => 47],

                // Sugar Preparation (5)
                ['id' => 'MCH-SUG-01', 'code' => 'SUG-MIL-01', 'name' => 'Sugar Pin Mill Hosokawa 01', 'section' => 'sugar-preparation', 'subType' => 'Milling Machine', 'status' => 'Running', 'capacity' => '600 kg/hr', 'utilization' => 88, 'batch' => 'SUG-2026-092', 'product' => 'Amoxicillin PFS Sugar'],
                ['id' => 'MCH-SUG-02', 'code' => 'SUG-MIL-02', 'name' => 'Sugar Hammer Mill Fitz 02', 'section' => 'sugar-preparation', 'subType' => 'Milling Machine', 'status' => 'Running', 'capacity' => '500 kg/hr', 'utilization' => 82, 'batch' => 'SUG-2026-093', 'product' => 'Cefixime PFS Sugar'],
                ['id' => 'MCH-SUG-03', 'code' => 'SUG-MIL-03', 'name' => 'Sugar Jet Mill Micronizer 03', 'section' => 'sugar-preparation', 'subType' => 'Milling Machine', 'status' => 'Idle', 'capacity' => '350 kg/hr', 'utilization' => 60],
                ['id' => 'MCH-SUG-04', 'code' => 'SUG-DRY-01', 'name' => 'Separate Sugar Fluid Dryer 01', 'section' => 'sugar-preparation', 'subType' => 'Separate Drying Machine', 'status' => 'Running', 'capacity' => '500 kg/batch', 'utilization' => 91, 'batch' => 'SUG-2026-090', 'product' => 'Azithromycin PFS Sugar'],
                ['id' => 'MCH-SUG-05', 'code' => 'SUG-DRY-02', 'name' => 'Separate Sugar Vacuum Dryer 02', 'section' => 'sugar-preparation', 'subType' => 'Separate Drying Machine', 'status' => 'Idle', 'capacity' => '400 kg/batch', 'utilization' => 65],
            ];

            foreach ($seeds as $idx => $s) {
                $batch = $s['batch'] ?? null;
                $product = $s['product'] ?? null;
                $status = $s['status'];

                $machine = Machine::create([
                    'id' => $s['id'],
                    'machine_code' => $s['code'],
                    'name' => $s['name'],
                    'section' => $s['section'],
                    'sub_type' => $s['subType'],
                    'status' => $status,
                    'capacity_label' => $s['capacity'],
                    'qualified_product_ids' => [
                        sprintf('PRD-%03d', (($idx % 24) + 1)),
                        sprintf('PRD-%03d', ((($idx + 3) % 24) + 1)),
                        sprintf('PRD-%03d', ((($idx + 7) % 24) + 1)),
                        sprintf('PRD-%03d', ((($idx + 11) % 24) + 1)),
                        sprintf('PRD-%03d', ((($idx + 15) % 24) + 1)),
                    ],
                    'current_batch_id' => $batch,
                    'current_batch_code' => $batch,
                    'current_product_name' => $product,
                    'utilization_pct' => $s['utilization'],
                    'last_maintenance_date' => sprintf('2026-11-%02d', 10 + ($idx % 18)),
                    'next_maintenance_date' => sprintf('2026-12-%02d', 20 + ($idx % 10)),
                ]);

                $isBreakdown = $status === 'Breakdown';

                $machine->maintenanceLogs()->create([
                    'id' => "MNT-{$s['id']}-1",
                    'date' => sprintf('2026-12-%02d', 1 + ($idx % 14)),
                    'type' => $isBreakdown ? 'Breakdown Repair' : 'Preventive',
                    'summary' => $isBreakdown
                        ? 'Main drive torque sensor fault & bearing inspection in progress'
                        : 'Scheduled GMP preventive lubrication, HEPA check, and sensor calibration',
                    'technician' => $idx % 2 === 0 ? 'Eng. Tariq Mahmud' : 'Eng. Nadia Karim',
                    'downtime_minutes' => $isBreakdown ? 240 : 90,
                    'status' => $isBreakdown ? 'In Progress' : 'Completed',
                ]);

                $machine->maintenanceLogs()->create([
                    'id' => "MNT-{$s['id']}-2",
                    'date' => sprintf('2026-11-%02d', 12 + ($idx % 15)),
                    'type' => 'Calibration',
                    'summary' => 'Load cell & speed RPM NIST-traceable verification',
                    'technician' => 'Eng. Rafiq Hasan',
                    'downtime_minutes' => 60,
                    'status' => 'Completed',
                ]);

                $machine->scheduleSlots()->create([
                    'id' => "SLT-{$s['id']}-1",
                    'date' => '2026-12-18',
                    'shift' => 'Shift A (06:00-14:00)',
                    'batch_code' => $batch ?? 'B-2026-1152',
                    'product_name' => $product ?? 'Scheduled Changeover',
                    'slot_type' => $status === 'Maintenance' ? 'Preventive Maintenance' : 'Production',
                    'utilization_pct' => $s['utilization'],
                ]);

                $isIdle = $status === 'Idle';

                $machine->scheduleSlots()->create([
                    'id' => "SLT-{$s['id']}-2",
                    'date' => '2026-12-18',
                    'shift' => 'Shift B (14:00-22:00)',
                    'batch_code' => $isIdle ? null : ($batch ?? 'B-2026-1190'),
                    'product_name' => $isIdle ? null : ($product ?? 'Paracetamol 500mg'),
                    'slot_type' => $isIdle ? 'Available' : 'Production',
                    'utilization_pct' => $isIdle ? 0 : 88,
                ]);

                $machine->scheduleSlots()->create([
                    'id' => "SLT-{$s['id']}-3",
                    'date' => '2026-12-18',
                    'shift' => 'Shift C (22:00-06:00)',
                    'batch_code' => null,
                    'product_name' => null,
                    'slot_type' => $idx % 4 === 0 ? 'Cleaning' : 'Available',
                    'utilization_pct' => $idx % 4 === 0 ? 35 : 0,
                ]);
            }
        });
    }
}
