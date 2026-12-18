import type { IbcSize, ProductionSectionId, StageType } from './common';

export type ProductType = 'Normal' | 'PFS';

export type GranulationType = 'Wet Granulation' | 'Dry Granulation' | 'Direct Compression';

export interface ProductRoutingStep {
    stepOrder: number;
    stageName: StageType;
    sectionId: ProductionSectionId;
    required: boolean;
    estimatedMinutes: number;
    eligibleMachineIds: string[];
    requiresIbc: boolean;
    notes?: string;
}

export interface ProductMaterialRequirement {
    materialId: string;
    materialCode: string;
    materialName: string;
    qtyPerBatch: number;
    unit: 'kg' | 'L' | 'g';
    isSugar?: boolean;
}

export interface Product {
    id: string;
    code: string;
    name: string;
    dosageForm: 'Tablet' | 'Film-Coated Tablet' | 'Capsule' | 'Sugar-Coated Tablet' | 'PFS Granules' | 'Chewable Tablet';
    productType: ProductType;
    granulationType: GranulationType;
    blendingStepsCount: number;
    requiresCoating: boolean;
    requiresSugarPreparation: boolean;
    batchSizeKg: number;
    batchSizeUnits: number;
    unitLabel: 'tablets' | 'capsules' | 'sachets';
    requiredIbcSize: IbcSize;
    ibcCompatibilityGroup: string;
    routing: ProductRoutingStep[];
    materialRequirements: ProductMaterialRequirement[];
    totalEstimatedMinutes: number;
    activeMonthlyDemandBatches: number;
    status: 'Active' | 'Validation' | 'Archived';
}
