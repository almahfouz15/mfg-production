import type { GranulationType, IbcSize, Product, ProductRoutingStep, ProductType } from '@/types';

interface ProductSeed {
    id: string;
    code: string;
    name: string;
    dosageForm: Product['dosageForm'];
    productType: ProductType;
    granulationType: GranulationType;
    blendingStepsCount: number;
    requiresCoating: boolean;
    requiresSugarPreparation: boolean;
    batchSizeKg: number;
    batchSizeUnits: number;
    unitLabel: Product['unitLabel'];
    requiredIbcSize: IbcSize;
    ibcCompatibilityGroup: string;
    apiMaterialId: string;
    apiMaterialCode: string;
    apiMaterialName: string;
    apiQty: number;
    demand: number;
}

function buildRouting(s: ProductSeed): ProductRoutingStep[] {
    const steps: ProductRoutingStep[] = [];
    let order = 1;

    if (s.requiresSugarPreparation) {
        steps.push({
            stepOrder: order++,
            stageName: 'Sugar Preparation',
            sectionId: 'sugar-preparation',
            required: true,
            estimatedMinutes: 210,
            eligibleMachineIds: ['MCH-SUG-01', 'MCH-SUG-02', 'MCH-SUG-04', 'MCH-SUG-05'],
            requiresIbc: false,
            notes: 'Raw Sugar → Milling → Separate Drying → Processed Sugar WH → QA Release required before PFS dispensing',
        });
    }

    steps.push({
        stepOrder: order++,
        stageName: 'Dispensing',
        sectionId: 'dispensing',
        required: true,
        estimatedMinutes: s.batchSizeKg > 450 ? 110 : 75,
        eligibleMachineIds: s.requiresSugarPreparation ? ['MCH-DSP-02', 'MCH-DSP-05'] : ['MCH-DSP-01', 'MCH-DSP-03', 'MCH-DSP-04'],
        requiresIbc: false,
        notes: s.requiresSugarPreparation
            ? 'Requires QA-released processed sugar and released API lots prior to weighing'
            : 'All raw materials must be QA-released before dispensing booth entry',
    });

    if (s.granulationType === 'Wet Granulation') {
        steps.push({
            stepOrder: order++,
            stageName: 'Wet Granulation',
            sectionId: 'granulation',
            required: true,
            estimatedMinutes: 180,
            eligibleMachineIds: ['MCH-GRN-01', 'MCH-GRN-02', 'MCH-GRN-03', 'MCH-GRN-08'],
            requiresIbc: true,
            notes: 'IBC assignment starts at Granulation output transfer',
        });
    } else if (s.granulationType === 'Dry Granulation') {
        steps.push({
            stepOrder: order++,
            stageName: 'Dry Granulation',
            sectionId: 'granulation',
            required: true,
            estimatedMinutes: 150,
            eligibleMachineIds: ['MCH-GRN-05', 'MCH-GRN-06', 'MCH-GRN-07'],
            requiresIbc: true,
            notes: 'Roller compaction & milling; IBC assigned at granulation discharge',
        });
    }

    if (s.blendingStepsCount >= 2) {
        steps.push({
            stepOrder: order++,
            stageName: 'Pre-Blending',
            sectionId: 'blending',
            required: true,
            estimatedMinutes: 55,
            eligibleMachineIds: ['MCH-BLD-01', 'MCH-BLD-02', 'MCH-BLD-04', 'MCH-BLD-05'],
            requiresIbc: true,
            notes: 'Step 1 of 2: Uniformity pre-blend inside assigned IBC',
        });
    }

    steps.push({
        stepOrder: order++,
        stageName: 'Final Blending',
        sectionId: 'blending',
        required: true,
        estimatedMinutes: 45,
        eligibleMachineIds: ['MCH-BLD-01', 'MCH-BLD-02', 'MCH-BLD-03', 'MCH-BLD-04', 'MCH-BLD-07'],
        requiresIbc: true,
        notes: 'Lubrication blending; same IBC continues directly to Compression',
    });

    if (s.productType === 'Normal' || s.dosageForm !== 'PFS Granules') {
        steps.push({
            stepOrder: order++,
            stageName: 'Compression',
            sectionId: 'compression',
            required: true,
            estimatedMinutes: s.batchSizeUnits > 800000 ? 320 : 210,
            eligibleMachineIds: ['MCH-CMP-01', 'MCH-CMP-02', 'MCH-CMP-03', 'MCH-CMP-05', 'MCH-CMP-06', 'MCH-CMP-07'],
            requiresIbc: true,
            notes: 'IBC remains docked until compression ends, then enters mandatory 90-min cleaning',
        });
    }

    if (s.requiresCoating) {
        steps.push({
            stepOrder: order++,
            stageName: 'Coating',
            sectionId: 'coating',
            required: true,
            estimatedMinutes: 195,
            eligibleMachineIds: ['MCH-COT-01', 'MCH-COT-02', 'MCH-COT-03', 'MCH-COT-04'],
            requiresIbc: false,
            notes: 'Optional stage per product — Coating does NOT require an IBC',
        });
    }

    return steps;
}

const SEEDS: ProductSeed[] = [
    { id: 'PRD-001', code: 'FG-MET-500', name: 'Metformin HCl 500mg', dosageForm: 'Film-Coated Tablet', productType: 'Normal', granulationType: 'Wet Granulation', blendingStepsCount: 2, requiresCoating: true, requiresSugarPreparation: false, batchSizeKg: 650, batchSizeUnits: 1000000, unitLabel: 'tablets', requiredIbcSize: '1500L', ibcCompatibilityGroup: 'Standard Solid Oral (SS-316L)', apiMaterialId: 'MAT-001', apiMaterialCode: 'API-MET-500', apiMaterialName: 'Metformin Hydrochloride USP', apiQty: 500, demand: 96 },
    { id: 'PRD-002', code: 'FG-MET-850', name: 'Metformin HCl 850mg', dosageForm: 'Film-Coated Tablet', productType: 'Normal', granulationType: 'Wet Granulation', blendingStepsCount: 2, requiresCoating: true, requiresSugarPreparation: false, batchSizeKg: 720, batchSizeUnits: 750000, unitLabel: 'tablets', requiredIbcSize: '1500L', ibcCompatibilityGroup: 'Standard Solid Oral (SS-316L)', apiMaterialId: 'MAT-001', apiMaterialCode: 'API-MET-500', apiMaterialName: 'Metformin Hydrochloride USP', apiQty: 637, demand: 68 },
    { id: 'PRD-003', code: 'FG-PCM-500', name: 'Paracetamol 500mg', dosageForm: 'Tablet', productType: 'Normal', granulationType: 'Wet Granulation', blendingStepsCount: 1, requiresCoating: false, requiresSugarPreparation: false, batchSizeKg: 600, batchSizeUnits: 1000000, unitLabel: 'tablets', requiredIbcSize: '1000L', ibcCompatibilityGroup: 'Standard Solid Oral (SS-316L)', apiMaterialId: 'MAT-002', apiMaterialCode: 'API-PCM-500', apiMaterialName: 'Paracetamol Micronized BP', apiQty: 500, demand: 112 },
    { id: 'PRD-004', code: 'FG-AMX-250P', name: 'Amoxicillin PFS 250mg', dosageForm: 'PFS Granules', productType: 'PFS', granulationType: 'Dry Granulation', blendingStepsCount: 2, requiresCoating: false, requiresSugarPreparation: true, batchSizeKg: 480, batchSizeUnits: 60000, unitLabel: 'sachets', requiredIbcSize: '1000L', ibcCompatibilityGroup: 'Beta-Lactam Dedicated', apiMaterialId: 'MAT-003', apiMaterialCode: 'API-AMX-250', apiMaterialName: 'Amoxicillin Trihydrate Compacted', apiQty: 140, demand: 74 },
    { id: 'PRD-005', code: 'FG-CEF-100P', name: 'Cefixime PFS 100mg', dosageForm: 'PFS Granules', productType: 'PFS', granulationType: 'Dry Granulation', blendingStepsCount: 2, requiresCoating: false, requiresSugarPreparation: true, batchSizeKg: 320, batchSizeUnits: 50000, unitLabel: 'sachets', requiredIbcSize: '500L', ibcCompatibilityGroup: 'Cephalosporin Dedicated', apiMaterialId: 'MAT-005', apiMaterialCode: 'API-CEF-100', apiMaterialName: 'Cefixime Trihydrate Micronized', apiQty: 75, demand: 58 },
    { id: 'PRD-006', code: 'FG-AZI-500', name: 'Azithromycin 500mg FC', dosageForm: 'Film-Coated Tablet', productType: 'Normal', granulationType: 'Wet Granulation', blendingStepsCount: 1, requiresCoating: true, requiresSugarPreparation: false, batchSizeKg: 420, batchSizeUnits: 500000, unitLabel: 'tablets', requiredIbcSize: '1000L', ibcCompatibilityGroup: 'Macrolide Dedicated', apiMaterialId: 'MAT-004', apiMaterialCode: 'API-AZI-500', apiMaterialName: 'Azithromycin Dihydrate USP', apiQty: 262, demand: 64 },
    { id: 'PRD-007', code: 'FG-AZI-200P', name: 'Azithromycin PFS 200mg', dosageForm: 'PFS Granules', productType: 'PFS', granulationType: 'Wet Granulation', blendingStepsCount: 2, requiresCoating: false, requiresSugarPreparation: true, batchSizeKg: 360, batchSizeUnits: 45000, unitLabel: 'sachets', requiredIbcSize: '500L', ibcCompatibilityGroup: 'Macrolide Dedicated', apiMaterialId: 'MAT-004', apiMaterialCode: 'API-AZI-500', apiMaterialName: 'Azithromycin Dihydrate USP', apiQty: 95, demand: 42 },
    { id: 'PRD-008', code: 'FG-ATR-020', name: 'Atorvastatin 20mg FC', dosageForm: 'Film-Coated Tablet', productType: 'Normal', granulationType: 'Wet Granulation', blendingStepsCount: 2, requiresCoating: true, requiresSugarPreparation: false, batchSizeKg: 180, batchSizeUnits: 600000, unitLabel: 'tablets', requiredIbcSize: '300L', ibcCompatibilityGroup: 'High-Potency Containment', apiMaterialId: 'MAT-006', apiMaterialCode: 'API-ATR-020', apiMaterialName: 'Atorvastatin Calcium Trihydrate', apiQty: 13, demand: 78 },
    { id: 'PRD-009', code: 'FG-ATR-010', name: 'Atorvastatin 10mg FC', dosageForm: 'Film-Coated Tablet', productType: 'Normal', granulationType: 'Wet Granulation', blendingStepsCount: 2, requiresCoating: true, requiresSugarPreparation: false, batchSizeKg: 150, batchSizeUnits: 750000, unitLabel: 'tablets', requiredIbcSize: '300L', ibcCompatibilityGroup: 'High-Potency Containment', apiMaterialId: 'MAT-006', apiMaterialCode: 'API-ATR-020', apiMaterialName: 'Atorvastatin Calcium Trihydrate', apiQty: 8.5, demand: 52 },
    { id: 'PRD-010', code: 'FG-IBU-400', name: 'Ibuprofen 400mg', dosageForm: 'Sugar-Coated Tablet', productType: 'Normal', granulationType: 'Dry Granulation', blendingStepsCount: 1, requiresCoating: true, requiresSugarPreparation: false, batchSizeKg: 580, batchSizeUnits: 850000, unitLabel: 'tablets', requiredIbcSize: '1000L', ibcCompatibilityGroup: 'Standard Solid Oral (SS-316L)', apiMaterialId: 'MAT-007', apiMaterialCode: 'API-IBU-400', apiMaterialName: 'Ibuprofen DC-90 Granular', apiQty: 380, demand: 71 },
    { id: 'PRD-011', code: 'FG-LOS-050', name: 'Losartan 50mg FC', dosageForm: 'Film-Coated Tablet', productType: 'Normal', granulationType: 'Dry Granulation', blendingStepsCount: 2, requiresCoating: true, requiresSugarPreparation: false, batchSizeKg: 260, batchSizeUnits: 800000, unitLabel: 'tablets', requiredIbcSize: '500L', ibcCompatibilityGroup: 'Standard Solid Oral (SS-316L)', apiMaterialId: 'MAT-008', apiMaterialCode: 'API-LOS-050', apiMaterialName: 'Losartan Potassium USP', apiQty: 40, demand: 63 },
    { id: 'PRD-012', code: 'FG-CIP-500', name: 'Ciprofloxacin 500mg', dosageForm: 'Film-Coated Tablet', productType: 'Normal', granulationType: 'Wet Granulation', blendingStepsCount: 1, requiresCoating: true, requiresSugarPreparation: false, batchSizeKg: 540, batchSizeUnits: 700000, unitLabel: 'tablets', requiredIbcSize: '1000L', ibcCompatibilityGroup: 'Standard Solid Oral (SS-316L)', apiMaterialId: 'MAT-009', apiMaterialCode: 'API-CIP-500', apiMaterialName: 'Ciprofloxacin HCl Monohydrate', apiQty: 385, demand: 55 },
    { id: 'PRD-013', code: 'FG-CLP-075', name: 'Clopidogrel 75mg', dosageForm: 'Film-Coated Tablet', productType: 'Normal', granulationType: 'Dry Granulation', blendingStepsCount: 2, requiresCoating: true, requiresSugarPreparation: false, batchSizeKg: 220, batchSizeUnits: 650000, unitLabel: 'tablets', requiredIbcSize: '500L', ibcCompatibilityGroup: 'Low-Moisture Dedicated', apiMaterialId: 'MAT-010', apiMaterialCode: 'API-CLP-075', apiMaterialName: 'Clopidogrel Bisulfate Form II', apiQty: 64, demand: 49 },
    { id: 'PRD-014', code: 'FG-AML-005', name: 'Amlodipine 5mg', dosageForm: 'Tablet', productType: 'Normal', granulationType: 'Direct Compression', blendingStepsCount: 2, requiresCoating: false, requiresSugarPreparation: false, batchSizeKg: 120, batchSizeUnits: 800000, unitLabel: 'tablets', requiredIbcSize: '300L', ibcCompatibilityGroup: 'Standard Solid Oral (SS-316L)', apiMaterialId: 'MAT-011', apiMaterialCode: 'EXC-MCC-102', apiMaterialName: 'Microcrystalline Cellulose PH-102', apiQty: 85, demand: 62 },
    { id: 'PRD-015', code: 'FG-MON-010', name: 'Montelukast 10mg', dosageForm: 'Film-Coated Tablet', productType: 'Normal', granulationType: 'Direct Compression', blendingStepsCount: 2, requiresCoating: true, requiresSugarPreparation: false, batchSizeKg: 95, batchSizeUnits: 450000, unitLabel: 'tablets', requiredIbcSize: '150L', ibcCompatibilityGroup: 'Light-Protected Containment', apiMaterialId: 'MAT-012', apiMaterialCode: 'EXC-LAC-200', apiMaterialName: 'Lactose Monohydrate 200 Mesh', apiQty: 62, demand: 44 },
    { id: 'PRD-016', code: 'FG-VAL-160', name: 'Valsartan 160mg', dosageForm: 'Film-Coated Tablet', productType: 'Normal', granulationType: 'Dry Granulation', blendingStepsCount: 1, requiresCoating: true, requiresSugarPreparation: false, batchSizeKg: 340, batchSizeUnits: 500000, unitLabel: 'tablets', requiredIbcSize: '500L', ibcCompatibilityGroup: 'Standard Solid Oral (SS-316L)', apiMaterialId: 'MAT-008', apiMaterialCode: 'API-LOS-050', apiMaterialName: 'Losartan Potassium USP', apiQty: 80, demand: 38 },
    { id: 'PRD-017', code: 'FG-AMX-500C', name: 'Amoxicillin 500mg Cap', dosageForm: 'Capsule', productType: 'Normal', granulationType: 'Dry Granulation', blendingStepsCount: 1, requiresCoating: false, requiresSugarPreparation: false, batchSizeKg: 410, batchSizeUnits: 680000, unitLabel: 'capsules', requiredIbcSize: '1000L', ibcCompatibilityGroup: 'Beta-Lactam Dedicated', apiMaterialId: 'MAT-003', apiMaterialCode: 'API-AMX-250', apiMaterialName: 'Amoxicillin Trihydrate Compacted', apiQty: 360, demand: 52 },
    { id: 'PRD-018', code: 'FG-AMX-125P', name: 'Amoxicillin PFS 125mg', dosageForm: 'PFS Granules', productType: 'PFS', granulationType: 'Dry Granulation', blendingStepsCount: 2, requiresCoating: false, requiresSugarPreparation: true, batchSizeKg: 410, batchSizeUnits: 55000, unitLabel: 'sachets', requiredIbcSize: '1000L', ibcCompatibilityGroup: 'Beta-Lactam Dedicated', apiMaterialId: 'MAT-003', apiMaterialCode: 'API-AMX-250', apiMaterialName: 'Amoxicillin Trihydrate Compacted', apiQty: 88, demand: 46 },
    { id: 'PRD-019', code: 'FG-PCM-120P', name: 'Paracetamol Pediatric PFS', dosageForm: 'PFS Granules', productType: 'PFS', granulationType: 'Wet Granulation', blendingStepsCount: 2, requiresCoating: false, requiresSugarPreparation: true, batchSizeKg: 350, batchSizeUnits: 50000, unitLabel: 'sachets', requiredIbcSize: '500L', ibcCompatibilityGroup: 'Standard Solid Oral (SS-316L)', apiMaterialId: 'MAT-002', apiMaterialCode: 'API-PCM-500', apiMaterialName: 'Paracetamol Micronized BP', apiQty: 110, demand: 36 },
    { id: 'PRD-020', code: 'FG-VIT-CHW', name: 'Vitamin C 500mg Chewable', dosageForm: 'Chewable Tablet', productType: 'Normal', granulationType: 'Direct Compression', blendingStepsCount: 1, requiresCoating: false, requiresSugarPreparation: false, batchSizeKg: 490, batchSizeUnits: 600000, unitLabel: 'tablets', requiredIbcSize: '1000L', ibcCompatibilityGroup: 'Standard Solid Oral (SS-316L)', apiMaterialId: 'MAT-018', apiMaterialCode: 'SUG-RAW-001', apiMaterialName: 'Pharma Grade Raw Sucrose EP/USP', apiQty: 160, demand: 40 },
    { id: 'PRD-021', code: 'FG-MET-XR1', name: 'Metformin XR 1000mg', dosageForm: 'Film-Coated Tablet', productType: 'Normal', granulationType: 'Wet Granulation', blendingStepsCount: 2, requiresCoating: true, requiresSugarPreparation: false, batchSizeKg: 760, batchSizeUnits: 600000, unitLabel: 'tablets', requiredIbcSize: '1500L', ibcCompatibilityGroup: 'Standard Solid Oral (SS-316L)', apiMaterialId: 'MAT-001', apiMaterialCode: 'API-MET-500', apiMaterialName: 'Metformin Hydrochloride USP', apiQty: 600, demand: 34 },
    { id: 'PRD-022', code: 'FG-ATR-040', name: 'Atorvastatin 40mg FC', dosageForm: 'Film-Coated Tablet', productType: 'Normal', granulationType: 'Wet Granulation', blendingStepsCount: 2, requiresCoating: true, requiresSugarPreparation: false, batchSizeKg: 110, batchSizeUnits: 320000, unitLabel: 'tablets', requiredIbcSize: '150L', ibcCompatibilityGroup: 'High-Potency Containment', apiMaterialId: 'MAT-006', apiMaterialCode: 'API-ATR-020', apiMaterialName: 'Atorvastatin Calcium Trihydrate', apiQty: 14, demand: 29 },
    { id: 'PRD-023', code: 'FG-MON-004', name: 'Montelukast 4mg Chewable', dosageForm: 'Chewable Tablet', productType: 'Normal', granulationType: 'Direct Compression', blendingStepsCount: 2, requiresCoating: false, requiresSugarPreparation: false, batchSizeKg: 42, batchSizeUnits: 250000, unitLabel: 'tablets', requiredIbcSize: '100L', ibcCompatibilityGroup: 'Light-Protected Containment', apiMaterialId: 'MAT-012', apiMaterialCode: 'EXC-LAC-200', apiMaterialName: 'Lactose Monohydrate 200 Mesh', apiQty: 26, demand: 24 },
    { id: 'PRD-024', code: 'FG-CEF-200', name: 'Cefixime 200mg Tablet', dosageForm: 'Film-Coated Tablet', productType: 'Normal', granulationType: 'Dry Granulation', blendingStepsCount: 1, requiresCoating: true, requiresSugarPreparation: false, batchSizeKg: 28, batchSizeUnits: 120000, unitLabel: 'tablets', requiredIbcSize: '50L', ibcCompatibilityGroup: 'Cephalosporin Dedicated', apiMaterialId: 'MAT-005', apiMaterialCode: 'API-CEF-100', apiMaterialName: 'Cefixime Trihydrate Micronized', apiQty: 16, demand: 22 },
];

export const PRODUCTS: Product[] = SEEDS.map((s) => {
    const routing = buildRouting(s);
    const totalEstimatedMinutes = routing.reduce((acc, r) => acc + r.estimatedMinutes, 0);
    return {
        id: s.id,
        code: s.code,
        name: s.name,
        dosageForm: s.dosageForm,
        productType: s.productType,
        granulationType: s.granulationType,
        blendingStepsCount: s.blendingStepsCount,
        requiresCoating: s.requiresCoating,
        requiresSugarPreparation: s.requiresSugarPreparation,
        batchSizeKg: s.batchSizeKg,
        batchSizeUnits: s.batchSizeUnits,
        unitLabel: s.unitLabel,
        requiredIbcSize: s.requiredIbcSize,
        ibcCompatibilityGroup: s.ibcCompatibilityGroup,
        routing,
        materialRequirements: [
            {
                materialId: s.apiMaterialId,
                materialCode: s.apiMaterialCode,
                materialName: s.apiMaterialName,
                qtyPerBatch: s.apiQty,
                unit: 'kg',
            },
            {
                materialId: 'MAT-011',
                materialCode: 'EXC-MCC-102',
                materialName: 'Microcrystalline Cellulose PH-102',
                qtyPerBatch: Math.round(s.batchSizeKg * 0.18),
                unit: 'kg',
            },
            {
                materialId: 'MAT-013',
                materialCode: 'BND-PVP-K30',
                materialName: 'Povidone K-30 (Plasdone)',
                qtyPerBatch: Math.round(s.batchSizeKg * 0.04),
                unit: 'kg',
            },
            ...(s.requiresSugarPreparation
                ? [
                      {
                          materialId: 'MAT-019',
                          materialCode: 'SUG-PRC-PFS',
                          materialName: 'Processed Milled & Dried Sugar (PFS)',
                          qtyPerBatch: Math.round(s.batchSizeKg * 0.55),
                          unit: 'kg' as const,
                          isSugar: true,
                      },
                  ]
                : []),
            ...(s.requiresCoating
                ? [
                      {
                          materialId: 'MAT-016',
                          materialCode: 'COT-OPD-WHT',
                          materialName: 'Opadry II White Film Coating',
                          qtyPerBatch: Math.round(s.batchSizeKg * 0.03),
                          unit: 'kg' as const,
                      },
                  ]
                : []),
        ],
        totalEstimatedMinutes,
        activeMonthlyDemandBatches: s.demand,
        status: s.id === 'PRD-024' ? 'Validation' : 'Active',
    };
});
