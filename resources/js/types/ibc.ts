import type { IbcSize, IbcStatus, ProductionSectionId } from './common';

export interface IbcTimelineEvent {
    id: string;
    timestamp: string;
    status: IbcStatus;
    location: string;
    batchCode?: string;
    notes: string;
    operator: string;
}

export interface IbcCleaningLog {
    id: string;
    completedAt: string;
    startedAt: string;
    durationMinutes: number;
    previousBatchCode: string;
    previousProductName: string;
    cleaningMethod: 'CIP Automated Wash' | 'Manual GMP Wash & Sanitize' | 'Swab Verification';
    qaVerifiedBy: string;
    result: 'Passed' | 'Pending Swab';
}

export interface IbcAssignmentLog {
    id: string;
    batchCode: string;
    productName: string;
    assignedAt: string;
    releasedAt?: string;
    stagesCovered: string;
}

export interface IbcRecord {
    id: string;
    ibcCode: string;
    size: IbcSize;
    status: IbcStatus;
    currentLocation: string;
    currentSection: ProductionSectionId | 'IBC Wash Bay' | 'IBC Staging';
    assignedBatchId: string | null;
    assignedBatchCode: string | null;
    assignedProductName: string | null;
    compatibilityGroup: string;
    compatibleProductTypes: string[];
    lastCleaningAt: string;
    cleaningStartedAt?: string | null;
    cleaningDurationMinutes: number; // 90 minutes standard post-compression
    cleaningRemainingMinutes?: number;
    nextAvailableTime: string;
    postCompressionCleanRequired: boolean;
    timeline: IbcTimelineEvent[];
    cleaningHistory: IbcCleaningLog[];
    assignmentHistory: IbcAssignmentLog[];
}
