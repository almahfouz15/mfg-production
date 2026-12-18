import type { Machine, MachineStatus, ProductionSectionId } from '@/types';

const SECTION_LABELS: Record<ProductionSectionId, string> = {
    dispensing: 'Dispensing',
    granulation: 'Granulation',
    blending: 'Blending',
    compression: 'Compression',
    coating: 'Coating',
    'sugar-preparation': 'Sugar Preparation',
};

interface MachineSeed {
    id: string;
    code: string;
    name: string;
    sectionId: ProductionSectionId;
    subType: string;
    status: MachineStatus;
    capacityLabel: string;
    utilizationPct: number;
    currentBatchCode?: string;
    currentProductName?: string;
}

const SEEDS: MachineSeed[] = [
    // Dispensing (5)
    { id: 'MCH-DSP-01', code: 'DSP-BTH-01', name: 'Laminar Dispensing Booth 01', sectionId: 'dispensing', subType: 'API Weighing Isolator', status: 'Running', capacityLabel: '500 kg/shift', utilizationPct: 88, currentBatchCode: 'B-2026-1184', currentProductName: 'Metformin HCl 500mg' },
    { id: 'MCH-DSP-02', code: 'DSP-BTH-02', name: 'Laminar Dispensing Booth 02', sectionId: 'dispensing', subType: 'API Weighing Isolator', status: 'Running', capacityLabel: '500 kg/shift', utilizationPct: 84, currentBatchCode: 'B-2026-1185', currentProductName: 'Amoxicillin PFS 250mg' },
    { id: 'MCH-DSP-03', code: 'DSP-BTH-03', name: 'Excipient Dispensing Bay 03', sectionId: 'dispensing', subType: 'Downflow Booth', status: 'Idle', capacityLabel: '1,200 kg/shift', utilizationPct: 67 },
    { id: 'MCH-DSP-04', code: 'DSP-BTH-04', name: 'High-Potency Isolator 04', sectionId: 'dispensing', subType: 'OEB-4 Containment', status: 'Running', capacityLabel: '250 kg/shift', utilizationPct: 91, currentBatchCode: 'B-2026-1186', currentProductName: 'Atorvastatin 20mg FC' },
    { id: 'MCH-DSP-05', code: 'DSP-BTH-05', name: 'PFS Sugar & Excipient Bay 05', sectionId: 'dispensing', subType: 'Cleanroom Booth', status: 'Maintenance', capacityLabel: '1,000 kg/shift', utilizationPct: 45 },

    // Granulation (8: 4 Wet, 4 Dry)
    { id: 'MCH-GRN-01', code: 'GRN-RMG-01', name: 'Rapid Mixer Granulator 600L', sectionId: 'granulation', subType: 'Wet Granulation Line', status: 'Running', capacityLabel: '600 L', utilizationPct: 93, currentBatchCode: 'B-2026-1178', currentProductName: 'Paracetamol 500mg' },
    { id: 'MCH-GRN-02', code: 'GRN-RMG-02', name: 'Rapid Mixer Granulator 400L', sectionId: 'granulation', subType: 'Wet Granulation Line', status: 'Running', capacityLabel: '400 L', utilizationPct: 86, currentBatchCode: 'B-2026-1179', currentProductName: 'Azithromycin 500mg FC' },
    { id: 'MCH-GRN-03', code: 'GRN-FBD-03', name: 'Fluid Bed Granulator-Dryer 03', sectionId: 'granulation', subType: 'Wet Granulation Line', status: 'Running', capacityLabel: '500 kg', utilizationPct: 89, currentBatchCode: 'B-2026-1180', currentProductName: 'Cefixime PFS 100mg' },
    { id: 'MCH-GRN-04', code: 'GRN-RMG-04', name: 'Rapid Mixer Granulator 250L', sectionId: 'granulation', subType: 'Wet Granulation Line', status: 'Idle', capacityLabel: '250 L', utilizationPct: 62 },
    { id: 'MCH-GRN-05', code: 'GRN-RLC-05', name: 'Roller Compactor Alexanderwerk 01', sectionId: 'granulation', subType: 'Dry Granulation Line', status: 'Running', capacityLabel: '350 kg/hr', utilizationPct: 82, currentBatchCode: 'B-2026-1181', currentProductName: 'Clopidogrel 75mg' },
    { id: 'MCH-GRN-06', code: 'GRN-RLC-06', name: 'Roller Compactor Gerteis 02', sectionId: 'granulation', subType: 'Dry Granulation Line', status: 'Breakdown', capacityLabel: '400 kg/hr', utilizationPct: 38 },
    { id: 'MCH-GRN-07', code: 'GRN-RLC-07', name: 'Dry Granulator FitzMill 03', sectionId: 'granulation', subType: 'Dry Granulation Line', status: 'Running', capacityLabel: '300 kg/hr', utilizationPct: 79, currentBatchCode: 'B-2026-1182', currentProductName: 'Valsartan 160mg' },
    { id: 'MCH-GRN-08', code: 'GRN-FBD-08', name: 'Fluid Bed Processor Glatt 08', sectionId: 'granulation', subType: 'Wet Granulation Line', status: 'Idle', capacityLabel: '800 kg', utilizationPct: 71 },

    // Blending (7)
    { id: 'MCH-BLD-01', code: 'BLD-BIN-01', name: 'IBC Bin Blender 1500L-A', sectionId: 'blending', subType: 'IBC Tumbler Blender', status: 'Running', capacityLabel: '1,500 L', utilizationPct: 90, currentBatchCode: 'B-2026-1171', currentProductName: 'Metformin HCl 850mg' },
    { id: 'MCH-BLD-02', code: 'BLD-BIN-02', name: 'IBC Bin Blender 1000L-B', sectionId: 'blending', subType: 'IBC Tumbler Blender', status: 'Running', capacityLabel: '1,000 L', utilizationPct: 87, currentBatchCode: 'B-2026-1172', currentProductName: 'Losartan 50mg FC' },
    { id: 'MCH-BLD-03', code: 'BLD-OCT-03', name: 'Octagonal Blender 1000L', sectionId: 'blending', subType: 'Octagonal Blender', status: 'Running', capacityLabel: '1,000 L', utilizationPct: 83, currentBatchCode: 'B-2026-1173', currentProductName: 'Ibuprofen 400mg' },
    { id: 'MCH-BLD-04', code: 'BLD-BIN-04', name: 'IBC Bin Blender 500L-C', sectionId: 'blending', subType: 'IBC Tumbler Blender', status: 'Idle', capacityLabel: '500 L', utilizationPct: 64 },
    { id: 'MCH-BLD-05', code: 'BLD-BIN-05', name: 'IBC Bin Blender 300L-D', sectionId: 'blending', subType: 'IBC Tumbler Blender', status: 'Running', capacityLabel: '300 L', utilizationPct: 85, currentBatchCode: 'B-2026-1174', currentProductName: 'Montelukast 10mg' },
    { id: 'MCH-BLD-06', code: 'BLD-DBL-06', name: 'Double Cone Blender 600L', sectionId: 'blending', subType: 'Double Cone Blender', status: 'Maintenance', capacityLabel: '600 L', utilizationPct: 49 },
    { id: 'MCH-BLD-07', code: 'BLD-BIN-07', name: 'IBC Bin Blender 150L-E', sectionId: 'blending', subType: 'IBC Tumbler Blender', status: 'Idle', capacityLabel: '150 L', utilizationPct: 58 },

    // Compression (8)
    { id: 'MCH-CMP-01', code: 'CMP-FET-01', name: 'Fette 2090i Rotary Press 01', sectionId: 'compression', subType: 'High-Speed Bilayer', status: 'Running', capacityLabel: '360,000 tab/hr', utilizationPct: 95, currentBatchCode: 'B-2026-1164', currentProductName: 'Metformin HCl 500mg' },
    { id: 'MCH-CMP-02', code: 'CMP-FET-02', name: 'Fette 1200i Rotary Press 02', sectionId: 'compression', subType: 'High-Speed Single', status: 'Running', capacityLabel: '240,000 tab/hr', utilizationPct: 91, currentBatchCode: 'B-2026-1165', currentProductName: 'Paracetamol 500mg' },
    { id: 'MCH-CMP-03', code: 'CMP-KIL-03', name: 'Korsch XL400 Tablet Press 03', sectionId: 'compression', subType: 'Rotary Tablet Press', status: 'Running', capacityLabel: '280,000 tab/hr', utilizationPct: 88, currentBatchCode: 'B-2026-1166', currentProductName: 'Amlodipine 5mg' },
    { id: 'MCH-CMP-04', code: 'CMP-KIL-04', name: 'Korsch XL200 Tablet Press 04', sectionId: 'compression', subType: 'Rotary Tablet Press', status: 'Breakdown', capacityLabel: '160,000 tab/hr', utilizationPct: 41 },
    { id: 'MCH-CMP-05', code: 'CMP-CAD-05', name: 'Cadmach CMB4 Press 05', sectionId: 'compression', subType: 'Double Rotary Press', status: 'Running', capacityLabel: '210,000 tab/hr', utilizationPct: 84, currentBatchCode: 'B-2026-1167', currentProductName: 'Ciprofloxacin 500mg' },
    { id: 'MCH-CMP-06', code: 'CMP-FET-06', name: 'Fette 3090i Rotary Press 06', sectionId: 'compression', subType: 'Ultra High-Speed', status: 'Running', capacityLabel: '450,000 tab/hr', utilizationPct: 92, currentBatchCode: 'B-2026-1168', currentProductName: 'Ibuprofen 400mg' },
    { id: 'MCH-CMP-07', code: 'CMP-IMA-07', name: 'IMA Prexima 300 Press 07', sectionId: 'compression', subType: 'Containment Press', status: 'Idle', capacityLabel: '180,000 tab/hr', utilizationPct: 68 },
    { id: 'MCH-CMP-08', code: 'CMP-KIL-08', name: 'Korsch XM12 Small-Batch 08', sectionId: 'compression', subType: 'Low-Volume Press', status: 'Idle', capacityLabel: '95,000 tab/hr', utilizationPct: 55 },

    // Coating (5) — Note: Coating does NOT require IBC
    { id: 'MCH-COT-01', code: 'COT-GLD-01', name: 'Glatt GC-1000 Auto Coater 01', sectionId: 'coating', subType: 'Perforated Film Coater', status: 'Running', capacityLabel: '450 kg/batch', utilizationPct: 89, currentBatchCode: 'B-2026-1158', currentProductName: 'Atorvastatin 20mg FC' },
    { id: 'MCH-COT-02', code: 'COT-OHT-02', name: 'O\'Hara Labcoat M300 Coater 02', sectionId: 'coating', subType: 'Perforated Film Coater', status: 'Running', capacityLabel: '300 kg/batch', utilizationPct: 85, currentBatchCode: 'B-2026-1159', currentProductName: 'Azithromycin 500mg FC' },
    { id: 'MCH-COT-03', code: 'COT-ACG-03', name: 'ACG SmartCoater 500 03', sectionId: 'coating', subType: 'Aqueous/Solvent Coater', status: 'Running', capacityLabel: '500 kg/batch', utilizationPct: 81, currentBatchCode: 'B-2026-1160', currentProductName: 'Losartan 50mg FC' },
    { id: 'MCH-COT-04', code: 'COT-SUG-04', name: 'Sugar Coating Pan 600kg 04', sectionId: 'coating', subType: 'Sugar Coating Pan', status: 'Idle', capacityLabel: '600 kg/batch', utilizationPct: 54 },
    { id: 'MCH-COT-05', code: 'COT-ACG-05', name: 'ACG SmartCoater 250 05', sectionId: 'coating', subType: 'Perforated Film Coater', status: 'Maintenance', capacityLabel: '250 kg/batch', utilizationPct: 47 },

    // Sugar Preparation (5: 3 Milling, 2 Separate Drying)
    { id: 'MCH-SUG-01', code: 'SUG-MIL-01', name: 'Sugar Pin Mill Hosokawa 01', sectionId: 'sugar-preparation', subType: 'Milling Machine', status: 'Running', capacityLabel: '600 kg/hr', utilizationPct: 88, currentBatchCode: 'SUG-2026-092', currentProductName: 'Amoxicillin PFS Sugar' },
    { id: 'MCH-SUG-02', code: 'SUG-MIL-02', name: 'Sugar Hammer Mill Fitz 02', sectionId: 'sugar-preparation', subType: 'Milling Machine', status: 'Running', capacityLabel: '500 kg/hr', utilizationPct: 82, currentBatchCode: 'SUG-2026-093', currentProductName: 'Cefixime PFS Sugar' },
    { id: 'MCH-SUG-03', code: 'SUG-MIL-03', name: 'Sugar Jet Mill Micronizer 03', sectionId: 'sugar-preparation', subType: 'Milling Machine', status: 'Idle', capacityLabel: '350 kg/hr', utilizationPct: 60 },
    { id: 'MCH-SUG-04', code: 'SUG-DRY-01', name: 'Separate Sugar Fluid Dryer 01', sectionId: 'sugar-preparation', subType: 'Separate Drying Machine', status: 'Running', capacityLabel: '500 kg/batch', utilizationPct: 91, currentBatchCode: 'SUG-2026-090', currentProductName: 'Azithromycin PFS Sugar' },
    { id: 'MCH-SUG-05', code: 'SUG-DRY-02', name: 'Separate Sugar Vacuum Dryer 02', sectionId: 'sugar-preparation', subType: 'Separate Drying Machine', status: 'Idle', capacityLabel: '400 kg/batch', utilizationPct: 65 },
];

export const MACHINES: Machine[] = SEEDS.map((s, idx) => ({
    id: s.id,
    machineCode: s.code,
    name: s.name,
    sectionId: s.sectionId,
    sectionLabel: SECTION_LABELS[s.sectionId],
    subType: s.subType,
    status: s.status,
    capacityLabel: s.capacityLabel,
    qualifiedProductIds: [
        `PRD-${String((idx % 24) + 1).padStart(3, '0')}`,
        `PRD-${String(((idx + 3) % 24) + 1).padStart(3, '0')}`,
        `PRD-${String(((idx + 7) % 24) + 1).padStart(3, '0')}`,
        `PRD-${String(((idx + 11) % 24) + 1).padStart(3, '0')}`,
        `PRD-${String(((idx + 15) % 24) + 1).padStart(3, '0')}`,
    ],
    currentBatchId: s.currentBatchCode ? s.currentBatchCode : null,
    currentBatchCode: s.currentBatchCode ?? null,
    currentProductName: s.currentProductName ?? null,
    availabilityLabel:
        s.status === 'Running'
            ? 'Occupied (Current Run)'
            : s.status === 'Idle'
              ? 'Available Immediately'
              : s.status === 'Maintenance'
                ? 'Scheduled PM Window'
                : 'Breakdown — Repair Active',
    nextAvailableAt:
        s.status === 'Idle'
            ? 'Now'
            : s.status === 'Running'
              ? 'Today 18:30'
              : s.status === 'Maintenance'
                ? 'Tomorrow 06:00'
                : 'Tomorrow 14:00 (Est.)',
    utilizationPct: s.utilizationPct,
    lastMaintenanceDate: `2026-11-${String(10 + (idx % 18)).padStart(2, '0')}`,
    nextMaintenanceDate: `2026-12-${String(20 + (idx % 10)).padStart(2, '0')}`,
    maintenanceLogs: [
        {
            id: `MNT-${s.id}-1`,
            date: `2026-12-${String(1 + (idx % 14)).padStart(2, '0')}`,
            type: s.status === 'Breakdown' ? 'Breakdown Repair' : 'Preventive',
            summary:
                s.status === 'Breakdown'
                    ? 'Main drive torque sensor fault & bearing inspection in progress'
                    : 'Scheduled GMP preventive lubrication, HEPA check, and sensor calibration',
            technician: idx % 2 === 0 ? 'Eng. Tariq Mahmud' : 'Eng. Nadia Karim',
            downtimeMinutes: s.status === 'Breakdown' ? 240 : 90,
            status: s.status === 'Breakdown' ? 'In Progress' : 'Completed',
        },
        {
            id: `MNT-${s.id}-2`,
            date: `2026-11-${String(12 + (idx % 15)).padStart(2, '0')}`,
            type: 'Calibration',
            summary: 'Load cell & speed RPM NIST-traceable verification',
            technician: 'Eng. Rafiq Hasan',
            downtimeMinutes: 60,
            status: 'Completed',
        },
    ],
    scheduleSlots: [
        {
            id: `SLT-${s.id}-1`,
            date: '2026-12-18',
            shift: 'Shift A (06:00-14:00)',
            batchCode: s.currentBatchCode ?? 'B-2026-1152',
            productName: s.currentProductName ?? 'Scheduled Changeover',
            slotType: s.status === 'Maintenance' ? 'Preventive Maintenance' : 'Production',
            utilizationPct: s.utilizationPct,
        },
        {
            id: `SLT-${s.id}-2`,
            date: '2026-12-18',
            shift: 'Shift B (14:00-22:00)',
            batchCode: s.status === 'Idle' ? undefined : s.currentBatchCode ?? 'B-2026-1190',
            productName: s.status === 'Idle' ? undefined : s.currentProductName ?? 'Paracetamol 500mg',
            slotType: s.status === 'Idle' ? 'Available' : 'Production',
            utilizationPct: s.status === 'Idle' ? 0 : 88,
        },
        {
            id: `SLT-${s.id}-3`,
            date: '2026-12-18',
            shift: 'Shift C (22:00-06:00)',
            slotType: idx % 4 === 0 ? 'Cleaning' : 'Available',
            utilizationPct: idx % 4 === 0 ? 35 : 0,
        },
    ],
}));
