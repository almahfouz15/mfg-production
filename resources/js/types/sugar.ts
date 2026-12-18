import type { QaStatus } from './common';

export type SugarWorkflowStage =
    | 'Raw Sugar Warehouse'
    | 'Sugar Issuing'
    | 'Milling Machine'
    | 'Separate Drying Machine'
    | 'Processed Sugar Warehouse'
    | 'QA Release'
    | 'PFS Dispensing';

export interface RawSugarLot {
    id: string;
    lotNumber: string;
    grade: 'Pharma Grade Sucrose EP/USP' | 'Fine Crystalline Sucrose' | 'Direct Compressible Sucrose';
    warehouseLocation: string;
    receivedQtyKg: number;
    availableQtyKg: number;
    reservedQtyKg: number;
    issuedQtyKg: number;
    moisturePct: number;
    qaStatus: QaStatus;
    expiryDate: string;
}

export interface SugarProcessBatch {
    id: string;
    sugarBatchCode: string;
    rawSugarLotNumber: string;
    targetPfsBatchCode: string;
    targetProductName: string;
    currentStage: SugarWorkflowStage;
    issuedDate: string;
    inputQtyKg: number;
    milledOutputQtyKg: number;
    driedOutputQtyKg: number;
    processLossKg: number;
    processLossPct: number;
    millingMachineId: string;
    millingMachineName: string;
    millingStatus: 'Completed' | 'Running' | 'Scheduled';
    dryingMachineId: string;
    dryingMachineName: string;
    dryingStatus: 'Completed' | 'Running' | 'Scheduled' | 'Pending Milling';
    finalMoisturePct: number;
    particleSizeD90Um: number;
    processedWarehouseBin: string;
    qaStatus: QaStatus;
    qaReleasedAt?: string;
    qaReleasedBy?: string;
    readyForPfsDispensing: boolean;
}
