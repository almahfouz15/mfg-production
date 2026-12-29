import type { BottleneckWarning, ScheduleBlock, ScheduleConflict, ScheduleVersion } from '@/types';

export const SCHEDULE_VERSIONS: ScheduleVersion[] = [
    {
        id: 'VER-003',
        versionCode: 'SCHED-2026.12.18-v3',
        name: 'AI Urgent-First + Breakdown Re-Route (Draft)',
        createdAt: '2026-12-18 15:30',
        createdBy: 'Intelligent Scheduler Engine',
        status: 'Pending Approval',
        onTimeDeliveryPct: 94.8,
        machineUtilizationPct: 86.2,
        urgentBatchesOnTime: 46,
        conflictCount: 2,
        notes: 'Re-routes 4 batches off breakdown machines (GRN-RLC-06, CMP-KIL-04) and prioritizes PFS urgent lots awaiting Sugar QA release.',
    },
    {
        id: 'VER-002',
        versionCode: 'SCHED-2026.12.18-v2',
        name: 'Shift B/C Balanced Horizon',
        createdAt: '2026-12-18 08:00',
        createdBy: 'Tanvir Ahmed (Planner)',
        status: 'Approved',
        onTimeDeliveryPct: 91.2,
        machineUtilizationPct: 82.5,
        urgentBatchesOnTime: 41,
        conflictCount: 4,
        notes: 'Active approved plant baseline before afternoon breakdown of Korsch XL200 Press 04.',
    },
    {
        id: 'VER-001',
        versionCode: 'SCHED-2026.12.17-v1',
        name: 'Weekly Master Baseline',
        createdAt: '2026-12-17 18:00',
        createdBy: 'Tanvir Ahmed (Planner)',
        status: 'Baseline',
        onTimeDeliveryPct: 88.6,
        machineUtilizationPct: 79.4,
        urgentBatchesOnTime: 37,
        conflictCount: 6,
        notes: 'Initial weekly plan prior to urgent Cefixime PFS order insertion.',
    },
];

export const SCHEDULE_BLOCKS: ScheduleBlock[] = [
    // Dispensing
    { id: 'SB-01', batchId: 'B-2026-1184', batchCode: 'B-2026-1184', productName: 'Metformin HCl 500mg', priority: 'Urgent', sectionId: 'dispensing', stageName: 'Dispensing', machineId: 'MCH-DSP-01', machineName: 'DSP-BTH-01', startHourOffset: 0, durationHours: 3, status: 'Running' },
    { id: 'SB-02', batchId: 'B-2026-1193', batchCode: 'B-2026-1193', productName: 'Cefixime PFS 100mg', priority: 'Urgent', sectionId: 'dispensing', stageName: 'Dispensing', machineId: 'MCH-DSP-02', machineName: 'DSP-BTH-02', startHourOffset: 4, durationHours: 3, status: 'Conflict', hasConflict: true, conflictNote: 'API-CEF-100 shortage (deficit 250 kg)' },
    { id: 'SB-03', batchId: 'B-2026-1185', batchCode: 'B-2026-1185', productName: 'Amoxicillin PFS 250mg', priority: 'Urgent', sectionId: 'dispensing', stageName: 'Dispensing', machineId: 'MCH-DSP-02', machineName: 'DSP-BTH-02', startHourOffset: 0, durationHours: 3.5, status: 'Running' },
    { id: 'SB-04', batchId: 'B-2026-1186', batchCode: 'B-2026-1186', productName: 'Atorvastatin 20mg FC', priority: 'High', sectionId: 'dispensing', stageName: 'Dispensing', machineId: 'MCH-DSP-04', machineName: 'DSP-BTH-04', startHourOffset: 1, durationHours: 2.5, status: 'Running' },
    // Granulation
    { id: 'SB-05', batchId: 'B-2026-1178', batchCode: 'B-2026-1178', productName: 'Paracetamol 500mg', priority: 'Urgent', sectionId: 'granulation', stageName: 'Wet Granulation', machineId: 'MCH-GRN-01', machineName: 'GRN-RMG-01', ibcCode: 'IBC-001-50L', startHourOffset: 0, durationHours: 4, status: 'Running' },
    { id: 'SB-06', batchId: 'B-2026-1184', batchCode: 'B-2026-1184', productName: 'Metformin HCl 500mg', priority: 'Urgent', sectionId: 'granulation', stageName: 'Wet Granulation', machineId: 'MCH-GRN-01', machineName: 'GRN-RMG-01', ibcCode: 'IBC-074-1500L', startHourOffset: 4.5, durationHours: 4, status: 'Urgent Recommendation' },
    { id: 'SB-07', batchId: 'B-2026-1180', batchCode: 'B-2026-1180', productName: 'Cefixime PFS 100mg', priority: 'Urgent', sectionId: 'granulation', stageName: 'Dry Granulation', machineId: 'MCH-GRN-05', machineName: 'GRN-RLC-05', ibcCode: 'IBC-003-150L', startHourOffset: 3.5, durationHours: 4.5, status: 'Conflict', hasConflict: true, conflictNote: 'Overlaps B-2026-1181 on Roller Compactor 01' },
    { id: 'SB-08', batchId: 'B-2026-1181', batchCode: 'B-2026-1181', productName: 'Clopidogrel 75mg', priority: 'High', sectionId: 'granulation', stageName: 'Dry Granulation', machineId: 'MCH-GRN-05', machineName: 'GRN-RLC-05', ibcCode: 'IBC-004-300L', startHourOffset: 0, durationHours: 4.5, status: 'Running' },
    // Blending
    { id: 'SB-09', batchId: 'B-2026-1171', batchCode: 'B-2026-1171', productName: 'Metformin HCl 850mg', priority: 'High', sectionId: 'blending', stageName: 'Pre-Blending', machineId: 'MCH-BLD-01', machineName: 'BLD-BIN-01', ibcCode: 'IBC-006-1000L', startHourOffset: 0, durationHours: 2.5, status: 'Running' },
    { id: 'SB-10', batchId: 'B-2026-1172', batchCode: 'B-2026-1172', productName: 'Losartan 50mg FC', priority: 'Normal', sectionId: 'blending', stageName: 'Final Blending', machineId: 'MCH-BLD-02', machineName: 'BLD-BIN-02', ibcCode: 'IBC-007-1500L', startHourOffset: 1, durationHours: 2, status: 'Running' },
    { id: 'SB-11', batchId: 'B-2026-1174', batchCode: 'B-2026-1174', productName: 'Montelukast 10mg', priority: 'Urgent', sectionId: 'blending', stageName: 'Pre-Blending', machineId: 'MCH-BLD-05', machineName: 'BLD-BIN-05', ibcCode: 'IBC-009-100L', startHourOffset: 0.5, durationHours: 2.5, status: 'Running' },
    { id: 'SB-12', batchId: 'B-2026-1178', batchCode: 'B-2026-1178', productName: 'Paracetamol 500mg', priority: 'Urgent', sectionId: 'blending', stageName: 'Final Blending', machineId: 'MCH-BLD-02', machineName: 'BLD-BIN-02', ibcCode: 'IBC-001-50L', startHourOffset: 4.5, durationHours: 2, status: 'Scheduled' },
    // Compression
    { id: 'SB-13', batchId: 'B-2026-1164', batchCode: 'B-2026-1164', productName: 'Metformin HCl 500mg', priority: 'Urgent', sectionId: 'compression', stageName: 'Compression', machineId: 'MCH-CMP-01', machineName: 'CMP-FET-01', ibcCode: 'IBC-010-150L', startHourOffset: 0, durationHours: 5.5, status: 'Running' },
    { id: 'SB-14', batchId: 'B-2026-1165', batchCode: 'B-2026-1165', productName: 'Paracetamol 500mg', priority: 'High', sectionId: 'compression', stageName: 'Compression', machineId: 'MCH-CMP-02', machineName: 'CMP-FET-02', ibcCode: 'IBC-011-300L', startHourOffset: 0, durationHours: 4.5, status: 'Running' },
    { id: 'SB-15', batchId: 'B-2026-1172', batchCode: 'B-2026-1172', productName: 'Losartan 50mg FC', priority: 'Normal', sectionId: 'compression', stageName: 'Compression', machineId: 'MCH-CMP-02', machineName: 'CMP-FET-02', ibcCode: 'IBC-007-1500L', startHourOffset: 5, durationHours: 4, status: 'Scheduled' },
    { id: 'SB-16', batchId: 'B-2026-1167', batchCode: 'B-2026-1167', productName: 'Ciprofloxacin 500mg', priority: 'High', sectionId: 'compression', stageName: 'Compression', machineId: 'MCH-CMP-05', machineName: 'CMP-CAD-05', ibcCode: 'IBC-013-1000L', startHourOffset: 0, durationHours: 5, status: 'Running' },
    // Coating (No IBC required)
    { id: 'SB-17', batchId: 'B-2026-1158', batchCode: 'B-2026-1158', productName: 'Atorvastatin 20mg FC', priority: 'High', sectionId: 'coating', stageName: 'Coating', machineId: 'MCH-COT-01', machineName: 'COT-GLD-01', ibcCode: null, startHourOffset: 0, durationHours: 3.5, status: 'Running' },
    { id: 'SB-18', batchId: 'B-2026-1164', batchCode: 'B-2026-1164', productName: 'Metformin HCl 500mg', priority: 'Urgent', sectionId: 'coating', stageName: 'Coating', machineId: 'MCH-COT-01', machineName: 'COT-GLD-01', ibcCode: null, startHourOffset: 6, durationHours: 4, status: 'Urgent Recommendation' },
    { id: 'SB-19', batchId: 'B-2026-1160', batchCode: 'B-2026-1160', productName: 'Losartan 50mg FC', priority: 'Urgent', sectionId: 'coating', stageName: 'Coating', machineId: 'MCH-COT-03', machineName: 'COT-ACG-03', ibcCode: null, startHourOffset: 0.5, durationHours: 3.5, status: 'Running' },
    // Sugar Preparation
    { id: 'SB-20', batchId: 'B-2026-1192', batchCode: 'B-2026-1192', productName: 'Azithromycin PFS 200mg', priority: 'Urgent', sectionId: 'sugar-preparation', stageName: 'Sugar Preparation', machineId: 'MCH-SUG-04', machineName: 'SUG-DRY-01', startHourOffset: 0, durationHours: 3, status: 'Running' },
    { id: 'SB-21', batchId: 'B-2026-1204', batchCode: 'B-2026-1204', productName: 'Amoxicillin PFS 125mg', priority: 'Normal', sectionId: 'sugar-preparation', stageName: 'Sugar Preparation', machineId: 'MCH-SUG-01', machineName: 'SUG-MIL-01', startHourOffset: 1, durationHours: 3.5, status: 'Running' },
];

export const SCHEDULE_CONFLICTS: ScheduleConflict[] = [
    {
        id: 'CNF-01',
        type: 'Machine Overlap',
        severity: 'critical',
        title: 'Roller Compactor 01 overlap (GRN-RLC-05)',
        description: 'B-2026-1180 re-routed from broken GRN-RLC-06 overlaps B-2026-1181 by 1.0 hr on GRN-RLC-05.',
        affectedBatches: ['B-2026-1180', 'B-2026-1181'],
        affectedResource: 'Roller Compactor Alexanderwerk 01',
        suggestedAction: 'Shift B-2026-1180 to Dry Granulator FitzMill 03 at 19:00',
    },
    {
        id: 'CNF-02',
        type: 'Material Shortage',
        severity: 'critical',
        title: 'Cefixime Trihydrate stock deficit for B-2026-1193',
        description: 'API-CEF-100 available quantity (310 kg) cannot cover scheduled urgent dispensing run.',
        affectedBatches: ['B-2026-1193', 'B-2026-1201'],
        affectedResource: 'API-CEF-100 (Cold Room Store)',
        suggestedAction: 'Expedite QC release of Quarantine lot or swap slot with B-2026-1186',
    },
    {
        id: 'CNF-03',
        type: 'IBC Unavailability',
        severity: 'warning',
        title: '1000L Beta-Lactam IBC cleaning turnaround tight',
        description: 'Two 1000L Beta-Lactam IBCs are currently in 90-minute post-compression CIP wash; next granulation slot starts in 45 min.',
        affectedBatches: ['B-2026-1185'],
        affectedResource: 'IBC Wash Bay 02 (1000L Beta-Lactam)',
        suggestedAction: 'Delay Granulation start by 45 min or reserve IBC-081-1000L once its 90-minute clean completes',
    },
    {
        id: 'CNF-04',
        type: 'Sugar QA Hold',
        severity: 'warning',
        title: 'PFS Sugar Batch SUG-2026-091 awaiting QA Release',
        description: 'Processed sugar drying completed, but QA moisture/sieve release is pending before PFS Dispensing.',
        affectedBatches: ['B-2026-1198'],
        affectedResource: 'Processed Sugar WH / QA Lab',
        suggestedAction: 'Prioritize QA release sign-off for SUG-2026-091 within 60 minutes',
    },
];

export const BOTTLENECK_WARNINGS: BottleneckWarning[] = [
    {
        id: 'BNK-01',
        sectionId: 'compression',
        sectionLabel: 'Compression',
        utilizationPct: 94,
        queueCount: 18,
        message: 'Press 04 breakdown shifted 6 batches onto Fette 2090i & 3090i, pushing Compression utilization to 94%.',
        recommendedMitigation: 'Activate Shift C overtime on IMA Prexima 300 (MCH-CMP-07) and prioritize Urgent lots.',
    },
    {
        id: 'BNK-02',
        sectionId: 'granulation',
        sectionLabel: 'Granulation (Dry)',
        utilizationPct: 89,
        queueCount: 11,
        message: 'Dry granulation capacity reduced 33% while Gerteis Roller Compactor 02 awaits bearing replacement.',
        recommendedMitigation: 'Route eligible PFS dry-granulation batches to FitzMill 03 overnight.',
    },
    {
        id: 'BNK-03',
        sectionId: 'sugar-preparation',
        sectionLabel: 'Sugar Preparation',
        utilizationPct: 86,
        queueCount: 7,
        message: 'Separate Sugar Drying queue building up behind Pin Mill 01 & Hammer Mill 02 outputs.',
        recommendedMitigation: 'Schedule Vacuum Dryer 02 (MCH-SUG-05) continuously across Shift B & C.',
    },
];
