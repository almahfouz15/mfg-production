import type { MachineStatus, ProductionSectionId } from './common';

export interface MachineMaintenanceLog {
    id: string;
    date: string;
    type: 'Preventive' | 'Corrective' | 'Calibration' | 'Breakdown Repair';
    summary: string;
    technician: string;
    downtimeMinutes: number;
    status: 'Completed' | 'Scheduled' | 'In Progress';
}

export interface MachineScheduleSlot {
    id: string;
    date: string;
    shift: 'Shift A (06:00-14:00)' | 'Shift B (14:00-22:00)' | 'Shift C (22:00-06:00)';
    batchCode?: string;
    productName?: string;
    slotType: 'Production' | 'Cleaning' | 'Preventive Maintenance' | 'Available';
    utilizationPct: number;
}

export interface Machine {
    id: string;
    machineCode: string;
    name: string;
    sectionId: ProductionSectionId;
    sectionLabel: string;
    subType: string;
    status: MachineStatus;
    capacityLabel: string;
    qualifiedProductIds: string[];
    currentBatchId: string | null;
    currentBatchCode: string | null;
    currentProductName: string | null;
    availabilityLabel: string;
    nextAvailableAt: string;
    utilizationPct: number;
    nextMaintenanceDate: string;
    lastMaintenanceDate: string;
    maintenanceLogs: MachineMaintenanceLog[];
    scheduleSlots: MachineScheduleSlot[];
}
