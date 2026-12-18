import type { Batch, BatchStageProgress, BatchStatus, PriorityLevel, ProductionSectionId, StageType } from '@/types';
import { PRODUCTS } from './products';
import { MACHINES } from './machines';
import { IBCS } from './ibcs';

const MACHINE_BY_ID = new Map(MACHINES.map((m) => [m.id, m]));

function buildStagesForBatch(
    batchCode: string,
    productIdx: number,
    status: BatchStatus,
    activeStageIdx: number,
    assignedIbcCode: string | null,
    baseDay: number
): BatchStageProgress[] {
    const product = PRODUCTS[productIdx];
    return product.routing.map((step, idx) => {
        let stepStatus: BatchStageProgress['status'] = 'Pending';
        let progressPct = 0;

        if (status === 'Completed') {
            stepStatus = 'Completed';
            progressPct = 100;
        } else if (status === 'Pending') {
            stepStatus = 'Pending';
            progressPct = 0;
        } else if (idx < activeStageIdx) {
            stepStatus = 'Completed';
            progressPct = 100;
        } else if (idx === activeStageIdx) {
            stepStatus = status === 'Delayed' ? 'Delayed' : 'Running';
            progressPct = status === 'Delayed' ? 42 : 64;
        }

        const eligibleId = step.eligibleMachineIds[idx % step.eligibleMachineIds.length];
        const machine = MACHINE_BY_ID.get(eligibleId);
        const dayStr = `2026-12-${String(Math.min(31, Math.max(1, baseDay))).padStart(2, '0')}`;
        const startHr = 6 + ((idx * 3) % 16);
        const endHr = Math.min(23, startHr + Math.max(1, Math.round(step.estimatedMinutes / 60)));

        return {
            stepOrder: step.stepOrder,
            stageName: step.stageName,
            sectionId: step.sectionId,
            status: stepStatus,
            assignedMachineId: machine?.id ?? null,
            assignedMachineName: machine?.name ?? null,
            requiresIbc: step.requiresIbc,
            assignedIbcCode: step.requiresIbc ? assignedIbcCode : null,
            plannedStart: `${dayStr} ${String(startHr).padStart(2, '0')}:00`,
            plannedEnd: `${dayStr} ${String(endHr).padStart(2, '0')}:30`,
            actualStart: stepStatus !== 'Pending' ? `${dayStr} ${String(startHr).padStart(2, '0')}:08` : undefined,
            actualEnd: stepStatus === 'Completed' ? `${dayStr} ${String(endHr).padStart(2, '0')}:15` : undefined,
            progressPct,
        };
    });
}

// Curated active / urgent / delayed batches matching machines & IBCs in the plant right now
interface CuratedSeed {
    code: string;
    productId: string;
    priority: PriorityLevel;
    status: BatchStatus;
    currentStage: StageType | 'Completed';
    sectionId: ProductionSectionId | 'completed';
    machineId: string | null;
    ibcId: string | null;
    materialReadiness: Batch['materialReadiness'];
    progressPct: number;
    deadline: string;
    delayReason?: string;
    delayMinutes?: number;
}

const CURATED_SEEDS: CuratedSeed[] = [
    { code: 'B-2026-1184', productId: 'PRD-001', priority: 'Urgent', status: 'In Progress', currentStage: 'Dispensing', sectionId: 'dispensing', machineId: 'MCH-DSP-01', ibcId: null, materialReadiness: 'Ready', progressPct: 18, deadline: '2026-12-19 18:00' },
    { code: 'B-2026-1185', productId: 'PRD-004', priority: 'Urgent', status: 'In Progress', currentStage: 'Dispensing', sectionId: 'dispensing', machineId: 'MCH-DSP-02', ibcId: null, materialReadiness: 'Ready', progressPct: 32, deadline: '2026-12-19 14:00' },
    { code: 'B-2026-1186', productId: 'PRD-008', priority: 'High', status: 'In Progress', currentStage: 'Dispensing', sectionId: 'dispensing', machineId: 'MCH-DSP-04', ibcId: null, materialReadiness: 'Ready', progressPct: 14, deadline: '2026-12-20 12:00' },
    { code: 'B-2026-1178', productId: 'PRD-003', priority: 'Urgent', status: 'In Progress', currentStage: 'Wet Granulation', sectionId: 'granulation', machineId: 'MCH-GRN-01', ibcId: 'IBC-001', materialReadiness: 'Ready', progressPct: 45, deadline: '2026-12-19 10:00' },
    { code: 'B-2026-1179', productId: 'PRD-006', priority: 'Normal', status: 'In Progress', currentStage: 'Wet Granulation', sectionId: 'granulation', machineId: 'MCH-GRN-02', ibcId: 'IBC-002', materialReadiness: 'Ready', progressPct: 41, deadline: '2026-12-20 16:00' },
    { code: 'B-2026-1180', productId: 'PRD-005', priority: 'Urgent', status: 'Delayed', currentStage: 'Dry Granulation', sectionId: 'granulation', machineId: 'MCH-GRN-03', ibcId: 'IBC-003', materialReadiness: 'Ready', progressPct: 38, deadline: '2026-12-18 22:00', delayReason: 'Upstream Roller Compactor 02 breakdown re-routing', delayMinutes: 145 },
    { code: 'B-2026-1181', productId: 'PRD-013', priority: 'High', status: 'In Progress', currentStage: 'Dry Granulation', sectionId: 'granulation', machineId: 'MCH-GRN-05', ibcId: 'IBC-004', materialReadiness: 'Ready', progressPct: 48, deadline: '2026-12-20 09:00' },
    { code: 'B-2026-1182', productId: 'PRD-016', priority: 'Normal', status: 'In Progress', currentStage: 'Dry Granulation', sectionId: 'granulation', machineId: 'MCH-GRN-07', ibcId: 'IBC-005', materialReadiness: 'Ready', progressPct: 35, deadline: '2026-12-21 12:00' },
    { code: 'B-2026-1171', productId: 'PRD-002', priority: 'High', status: 'In Progress', currentStage: 'Pre-Blending', sectionId: 'blending', machineId: 'MCH-BLD-01', ibcId: 'IBC-006', materialReadiness: 'Ready', progressPct: 62, deadline: '2026-12-19 16:00' },
    { code: 'B-2026-1172', productId: 'PRD-011', priority: 'Normal', status: 'In Progress', currentStage: 'Final Blending', sectionId: 'blending', machineId: 'MCH-BLD-02', ibcId: 'IBC-007', materialReadiness: 'Ready', progressPct: 68, deadline: '2026-12-19 20:00' },
    { code: 'B-2026-1173', productId: 'PRD-010', priority: 'Normal', status: 'In Progress', currentStage: 'Final Blending', sectionId: 'blending', machineId: 'MCH-BLD-03', ibcId: 'IBC-008', materialReadiness: 'Ready', progressPct: 66, deadline: '2026-12-20 08:00' },
    { code: 'B-2026-1174', productId: 'PRD-015', priority: 'Urgent', status: 'Delayed', currentStage: 'Pre-Blending', sectionId: 'blending', machineId: 'MCH-BLD-05', ibcId: 'IBC-009', materialReadiness: 'Ready', progressPct: 54, deadline: '2026-12-18 20:00', delayReason: 'Double-cone blender PM overrun + IBC staging queue', delayMinutes: 85 },
    { code: 'B-2026-1164', productId: 'PRD-001', priority: 'Urgent', status: 'In Progress', currentStage: 'Compression', sectionId: 'compression', machineId: 'MCH-CMP-01', ibcId: 'IBC-010', materialReadiness: 'Ready', progressPct: 78, deadline: '2026-12-18 21:00' },
    { code: 'B-2026-1165', productId: 'PRD-003', priority: 'High', status: 'In Progress', currentStage: 'Compression', sectionId: 'compression', machineId: 'MCH-CMP-02', ibcId: 'IBC-011', materialReadiness: 'Ready', progressPct: 86, deadline: '2026-12-18 23:00' },
    { code: 'B-2026-1166', productId: 'PRD-014', priority: 'Normal', status: 'In Progress', currentStage: 'Compression', sectionId: 'compression', machineId: 'MCH-CMP-03', ibcId: 'IBC-012', materialReadiness: 'Ready', progressPct: 81, deadline: '2026-12-19 11:00' },
    { code: 'B-2026-1167', productId: 'PRD-012', priority: 'High', status: 'Delayed', currentStage: 'Compression', sectionId: 'compression', machineId: 'MCH-CMP-05', ibcId: 'IBC-013', materialReadiness: 'Ready', progressPct: 74, deadline: '2026-12-18 19:00', delayReason: 'Korsch XL200 Press 04 breakdown forced batch reassignment', delayMinutes: 190 },
    { code: 'B-2026-1168', productId: 'PRD-010', priority: 'Normal', status: 'In Progress', currentStage: 'Compression', sectionId: 'compression', machineId: 'MCH-CMP-06', ibcId: 'IBC-014', materialReadiness: 'Ready', progressPct: 76, deadline: '2026-12-19 15:00' },
    { code: 'B-2026-1158', productId: 'PRD-008', priority: 'High', status: 'In Progress', currentStage: 'Coating', sectionId: 'coating', machineId: 'MCH-COT-01', ibcId: null, materialReadiness: 'Ready', progressPct: 91, deadline: '2026-12-18 22:00' },
    { code: 'B-2026-1159', productId: 'PRD-006', priority: 'Normal', status: 'In Progress', currentStage: 'Coating', sectionId: 'coating', machineId: 'MCH-COT-02', ibcId: null, materialReadiness: 'Ready', progressPct: 89, deadline: '2026-12-19 06:00' },
    { code: 'B-2026-1160', productId: 'PRD-011', priority: 'Urgent', status: 'Delayed', currentStage: 'Coating', sectionId: 'coating', machineId: 'MCH-COT-03', ibcId: null, materialReadiness: 'Partial', progressPct: 88, deadline: '2026-12-18 18:30', delayReason: 'Opadry White coating suspension filter changeover', delayMinutes: 65 },
    { code: 'B-2026-1192', productId: 'PRD-007', priority: 'Urgent', status: 'Pending', currentStage: 'Sugar Preparation', sectionId: 'sugar-preparation', machineId: 'MCH-SUG-04', ibcId: null, materialReadiness: 'Sugar QA Pending', progressPct: 12, deadline: '2026-12-19 17:00', delayReason: 'Awaiting processed sugar drying & QA release (SUG-2026-090)' },
    { code: 'B-2026-1193', productId: 'PRD-005', priority: 'Urgent', status: 'Delayed', currentStage: 'Dispensing', sectionId: 'dispensing', machineId: null, ibcId: null, materialReadiness: 'Shortage', progressPct: 0, deadline: '2026-12-19 12:00', delayReason: 'API-CEF-100 available stock below batch requirement (Shortage)', delayMinutes: 210 },
    { code: 'B-2026-1198', productId: 'PRD-005', priority: 'High', status: 'Pending', currentStage: 'Sugar Preparation', sectionId: 'sugar-preparation', machineId: 'MCH-SUG-05', ibcId: null, materialReadiness: 'Sugar QA Pending', progressPct: 15, deadline: '2026-12-20 10:00' },
    { code: 'B-2026-1204', productId: 'PRD-018', priority: 'Normal', status: 'Pending', currentStage: 'Sugar Preparation', sectionId: 'sugar-preparation', machineId: 'MCH-SUG-01', ibcId: null, materialReadiness: 'Sugar QA Pending', progressPct: 8, deadline: '2026-12-20 18:00' },
];

const CURATED_BY_CODE = new Map(CURATED_SEEDS.map((c) => [c.code, c]));

// Generate 1,240 realistic monthly batches (B-2026-0001 .. B-2026-1240)
// Monthly breakdown: ~820 Completed, ~135 In Progress, ~210 Pending, ~52 Delayed, ~23 On Hold
export const BATCHES: Batch[] = Array.from({ length: 1240 }, (_, idx) => {
    const seq = idx + 1;
    const batchCode = `B-2026-${String(seq).padStart(4, '0')}`;
    const curated = CURATED_BY_CODE.get(batchCode);

    const productIdx = curated
        ? PRODUCTS.findIndex((p) => p.id === curated.productId)
        : (idx * 7 + 3) % PRODUCTS.length;
    const product = PRODUCTS[productIdx >= 0 ? productIdx : 0];

    let status: BatchStatus;
    let priority: PriorityLevel;
    let progressPct: number;
    let activeStageIdx = 0;

    if (curated) {
        status = curated.status;
        priority = curated.priority;
        progressPct = curated.progressPct;
        activeStageIdx = Math.max(
            0,
            product.routing.findIndex((r) => r.stageName === curated.currentStage)
        );
    } else if (seq <= 812) {
        status = 'Completed';
        priority = idx % 9 === 0 ? 'High' : 'Normal';
        progressPct = 100;
        activeStageIdx = product.routing.length - 1;
    } else if (seq <= 940) {
        status = 'In Progress';
        priority = idx % 6 === 0 ? 'Urgent' : idx % 3 === 0 ? 'High' : 'Normal';
        activeStageIdx = idx % product.routing.length;
        progressPct = Math.min(95, Math.max(10, Math.round(((activeStageIdx + 0.5) / product.routing.length) * 100)));
    } else if (seq <= 992) {
        status = 'Delayed';
        priority = idx % 2 === 0 ? 'Urgent' : 'High';
        activeStageIdx = idx % Math.max(1, product.routing.length - 1);
        progressPct = Math.min(82, Math.max(12, Math.round(((activeStageIdx + 0.3) / product.routing.length) * 100)));
    } else if (seq <= 1015) {
        status = 'On Hold';
        priority = 'High';
        activeStageIdx = 0;
        progressPct = 5;
    } else {
        status = 'Pending';
        priority = idx % 10 === 0 ? 'Urgent' : idx % 4 === 0 ? 'High' : idx % 7 === 0 ? 'Low' : 'Normal';
        activeStageIdx = 0;
        progressPct = 0;
    }

    const activeStep = product.routing[activeStageIdx] ?? product.routing[0];
    const currentStage = curated
        ? curated.currentStage
        : status === 'Completed'
          ? 'Completed'
          : activeStep.stageName;
    const currentSectionId = curated
        ? curated.sectionId
        : status === 'Completed'
          ? 'completed'
          : activeStep.sectionId;

    const assignedMachineId = curated
        ? curated.machineId
        : status === 'Pending' || status === 'On Hold'
          ? null
          : activeStep.eligibleMachineIds[idx % activeStep.eligibleMachineIds.length];
    const machine = assignedMachineId ? MACHINE_BY_ID.get(assignedMachineId) : null;

    const needsIbcAtCurrentOrPast =
        status !== 'Completed' &&
        status !== 'Pending' &&
        (activeStep.requiresIbc || currentSectionId === 'granulation' || currentSectionId === 'blending' || currentSectionId === 'compression');
    const ibcRecord = curated?.ibcId
        ? IBCS.find((i) => i.id === curated.ibcId)
        : needsIbcAtCurrentOrPast
          ? IBCS[idx % IBCS.length]
          : null;

    const baseDay = seq <= 812 ? 1 + (seq % 17) : 18 + (seq % 12);
    const dayPadded = String(Math.min(31, baseDay)).padStart(2, '0');
    const deadlineDay = String(Math.min(31, baseDay + 2)).padStart(2, '0');

    const materialReadiness: Batch['materialReadiness'] = curated
        ? curated.materialReadiness
        : status === 'On Hold'
          ? product.requiresSugarPreparation
              ? 'Sugar QA Pending'
              : 'Shortage'
          : status === 'Delayed' && idx % 5 === 0
            ? 'Shortage'
            : 'Ready';

    const stages = buildStagesForBatch(
        batchCode,
        productIdx >= 0 ? productIdx : 0,
        status,
        activeStageIdx,
        ibcRecord?.ibcCode ?? null,
        baseDay
    );

    const completedUnits = Math.round((product.batchSizeUnits * progressPct) / 100);

    return {
        id: batchCode,
        batchCode,
        productId: product.id,
        productCode: product.code,
        productName: product.name,
        productType: product.productType,
        priority,
        status,
        currentStage,
        currentSectionId,
        quantityKg: product.batchSizeKg,
        quantityUnits: product.batchSizeUnits,
        unitLabel: product.unitLabel,
        completedUnits,
        progressPct,
        deliveryDeadline: curated ? curated.deadline : `2026-12-${deadlineDay} 18:00`,
        plannedStart: `2026-12-${dayPadded} 06:00`,
        plannedEnd: `2026-12-${deadlineDay} 14:00`,
        materialReadiness,
        sugarQaStatus: product.requiresSugarPreparation
            ? materialReadiness === 'Sugar QA Pending'
                ? 'Pending QA'
                : 'Released'
            : undefined,
        assignedMachineId: machine?.id ?? null,
        assignedMachineName: machine?.name ?? null,
        assignedIbcId: ibcRecord?.id ?? null,
        assignedIbcCode: ibcRecord?.ibcCode ?? null,
        requiredIbcSize: product.requiredIbcSize,
        ibcCleaningRequiredAfterCompression: product.routing.some((r) => r.stageName === 'Compression'),
        delayReason: curated?.delayReason ?? (status === 'Delayed' ? 'Stage changeover queue & resource contention' : undefined),
        delayMinutes: curated?.delayMinutes ?? (status === 'Delayed' ? 45 + (idx % 120) : undefined),
        stages,
        timeline: [
            {
                id: `${batchCode}-E1`,
                timestamp: `2026-12-${dayPadded} 06:00`,
                stage: 'Planning',
                title: 'Batch Released to Floor',
                details: `Scheduled ${product.batchSizeUnits.toLocaleString()} ${product.unitLabel} (${product.batchSizeKg} kg) via ${product.granulationType} routing.`,
                actor: 'Tanvir Ahmed (Planner)',
                type: 'info',
            },
            {
                id: `${batchCode}-E2`,
                timestamp: `2026-12-${dayPadded} 08:15`,
                stage: 'Materials',
                title: materialReadiness === 'Ready' ? 'Materials & QA Verified' : `Material Status: ${materialReadiness}`,
                details: product.requiresSugarPreparation
                    ? 'PFS batch: checked processed sugar QA release before dispensing.'
                    : 'All API and excipient lots checked for dispensing.',
                actor: 'Kamrul Islam (WH)',
                type: materialReadiness === 'Ready' ? 'success' : 'warning',
            },
            ...(ibcRecord
                ? [
                      {
                          id: `${batchCode}-E3`,
                          timestamp: `2026-12-${dayPadded} 10:30`,
                          stage: 'IBC Allocation',
                          title: `IBC ${ibcRecord.ibcCode} Assigned`,
                          details: 'IBC assigned at Granulation; remains docked through Blending and Compression (90m CIP cleaning follows Compression).',
                          actor: 'System Allocation',
                          type: 'info' as const,
                      },
                  ]
                : []),
        ],
    };
});
