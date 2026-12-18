import type { BatchStatus, IbcSize, PriorityLevel, ProductionSectionId, QaStatus, StageType } from './common';
import type { ProductType } from './product';

export interface BatchStageProgress {
    stepOrder: number;
    stageName: StageType;
    sectionId: ProductionSectionId;
    status: 'Completed' | 'Running' | 'Pending' | 'Delayed' | 'Skipped';
    assignedMachineId: string | null;
    assignedMachineName: string | null;
    requiresIbc: boolean;
    assignedIbcCode: string | null;
    plannedStart: string;
    plannedEnd: string;
    actualStart?: string;
    actualEnd?: string;
    progressPct: number;
}

export interface BatchTimelineEvent {
    id: string;
    timestamp: string;
    stage: string;
    title: string;
    details: string;
    actor: string;
    type: 'info' | 'success' | 'warning' | 'danger';
}

export interface Batch {
    id: string;
    batchCode: string;
    productId: string;
    productCode: string;
    productName: string;
    productType: ProductType;
    priority: PriorityLevel;
    status: BatchStatus;
    currentStage: StageType | 'Completed';
    currentSectionId: ProductionSectionId | 'completed';
    quantityKg: number;
    quantityUnits: number;
    unitLabel: 'tablets' | 'capsules' | 'sachets';
    completedUnits: number;
    progressPct: number;
    deliveryDeadline: string;
    plannedStart: string;
    plannedEnd: string;
    materialReadiness: 'Ready' | 'Partial' | 'Shortage' | 'Sugar QA Pending';
    sugarQaStatus?: QaStatus;
    assignedMachineId: string | null;
    assignedMachineName: string | null;
    assignedIbcId: string | null;
    assignedIbcCode: string | null;
    requiredIbcSize: IbcSize;
    ibcCleaningRequiredAfterCompression: boolean;
    delayReason?: string;
    delayMinutes?: number;
    stages: BatchStageProgress[];
    timeline: BatchTimelineEvent[];
}

export interface ScheduleBlock {
    id: string;
    batchId: string;
    batchCode: string;
    productName: string;
    priority: PriorityLevel;
    sectionId: ProductionSectionId;
    stageName: StageType;
    machineId: string;
    machineName: string;
    ibcCode?: string | null;
    startHourOffset: number; // hours from day 06:00 start (0..72)
    durationHours: number;
    status: 'Scheduled' | 'Running' | 'Conflict' | 'Urgent Recommendation';
    hasConflict?: boolean;
    conflictNote?: string;
}

export interface ScheduleConflict {
    id: string;
    type: 'Machine Overlap' | 'Material Shortage' | 'IBC Unavailability' | 'Sugar QA Hold';
    severity: 'critical' | 'warning';
    title: string;
    description: string;
    affectedBatches: string[];
    affectedResource: string;
    suggestedAction: string;
}

export interface BottleneckWarning {
    id: string;
    sectionId: ProductionSectionId;
    sectionLabel: string;
    utilizationPct: number;
    queueCount: number;
    message: string;
    recommendedMitigation: string;
}

export interface ScheduleVersion {
    id: string;
    versionCode: string;
    name: string;
    createdAt: string;
    createdBy: string;
    status: 'Pending Approval' | 'Approved' | 'Rejected' | 'Baseline';
    onTimeDeliveryPct: number;
    machineUtilizationPct: number;
    urgentBatchesOnTime: number;
    conflictCount: number;
    notes: string;
}
