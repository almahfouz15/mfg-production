import type { AlertSeverity, QaStatus } from './common';

export interface RawMaterial {
    id: string;
    code: string;
    name: string;
    category: 'API' | 'Excipient' | 'Binder / Disintegrant' | 'Coating Polymer' | 'Sugar / Sweetener' | 'Solvent';
    unit: 'kg' | 'L';
    availableQty: number;
    reservedQty: number;
    issuedQty: number;
    releasedQty: number;
    quarantineQty: number;
    reorderLevel: number;
    primaryWarehouseId: string;
    primaryWarehouseName: string;
    supplier: string;
    leadTimeDays: number;
    shortageStatus: 'Adequate' | 'Low Stock' | 'Critical Shortage';
}

export interface Warehouse {
    id: string;
    code: string;
    name: string;
    type: 'Main Raw Material' | 'Cold Room (2-8°C)' | 'Quarantine / QC Hold' | 'Processed Sugar Store' | 'Staging & Packaging';
    location: string;
    temperatureRange: string;
    humidityRange: string;
    totalBins: number;
    occupiedBins: number;
    totalCapacityKg: number;
    currentStockKg: number;
    manager: string;
}

export interface WarehouseStockLot {
    id: string;
    lotNumber: string;
    materialId: string;
    materialCode: string;
    materialName: string;
    warehouseId: string;
    warehouseName: string;
    binLocation: string;
    availableQty: number;
    reservedQty: number;
    issuedQty: number;
    releasedQty: number;
    unit: 'kg' | 'L';
    qaStatus: QaStatus;
    expiryDate: string;
    receivedDate: string;
}

export interface StockMovement {
    id: string;
    timestamp: string;
    type: 'Receiving' | 'Reservation' | 'Issuing' | 'QA Release' | 'Transfer' | 'Return';
    materialCode: string;
    materialName: string;
    lotNumber: string;
    quantity: number;
    unit: 'kg' | 'L';
    warehouseName: string;
    batchCode?: string;
    performedBy: string;
    notes: string;
}

export interface BatchMaterialConsumption {
    id: string;
    batchId: string;
    batchCode: string;
    productName: string;
    materialCode: string;
    materialName: string;
    lotNumber: string;
    plannedQty: number;
    issuedQty: number;
    consumedQty: number;
    varianceQty: number;
    unit: 'kg' | 'L';
    status: 'Issued' | 'Consumed' | 'Reserved' | 'Shortage';
}

export interface ShortageAlert {
    id: string;
    materialId: string;
    materialCode: string;
    materialName: string;
    requiredQty: number;
    availableQty: number;
    deficitQty: number;
    unit: 'kg' | 'L';
    impactedBatches: string[];
    severity: AlertSeverity;
    expectedReplenishmentDate: string;
}
