import type { IbcRecord, IbcSize, IbcStatus, ProductionSectionId } from '@/types';

const SIZES: IbcSize[] = ['50L', '100L', '150L', '300L', '500L', '1000L', '1500L'];

const COMPAT_GROUPS = [
    'Standard Solid Oral (SS-316L)',
    'Beta-Lactam Dedicated',
    'Cephalosporin Dedicated',
    'High-Potency Containment',
    'Macrolide Dedicated',
];

const ACTIVE_PAIRS: Array<{ batchCode: string; productName: string; section: ProductionSectionId; location: string }> = [
    { batchCode: 'B-2026-1178', productName: 'Paracetamol 500mg', section: 'granulation', location: 'Granulation Bay 01 (RMG-01)' },
    { batchCode: 'B-2026-1179', productName: 'Azithromycin 500mg FC', section: 'granulation', location: 'Granulation Bay 02 (RMG-02)' },
    { batchCode: 'B-2026-1180', productName: 'Cefixime PFS 100mg', section: 'granulation', location: 'Granulation Bay 03 (FBD-03)' },
    { batchCode: 'B-2026-1181', productName: 'Clopidogrel 75mg', section: 'granulation', location: 'Dry Granulation Bay 05' },
    { batchCode: 'B-2026-1171', productName: 'Metformin HCl 850mg', section: 'blending', location: 'Blending Suite 01 (BIN-01)' },
    { batchCode: 'B-2026-1172', productName: 'Losartan 50mg FC', section: 'blending', location: 'Blending Suite 02 (BIN-02)' },
    { batchCode: 'B-2026-1173', productName: 'Ibuprofen 400mg', section: 'blending', location: 'Blending Suite 03 (OCT-03)' },
    { batchCode: 'B-2026-1174', productName: 'Montelukast 10mg', section: 'blending', location: 'Blending Suite 05 (BIN-05)' },
    { batchCode: 'B-2026-1164', productName: 'Metformin HCl 500mg', section: 'compression', location: 'Compression Suite 01 (FET-01)' },
    { batchCode: 'B-2026-1165', productName: 'Paracetamol 500mg', section: 'compression', location: 'Compression Suite 02 (FET-02)' },
    { batchCode: 'B-2026-1166', productName: 'Amlodipine 5mg', section: 'compression', location: 'Compression Suite 03 (KIL-03)' },
    { batchCode: 'B-2026-1167', productName: 'Ciprofloxacin 500mg', section: 'compression', location: 'Compression Suite 05 (CAD-05)' },
    { batchCode: 'B-2026-1168', productName: 'Ibuprofen 400mg', section: 'compression', location: 'Compression Suite 06 (FET-06)' },
];

export const IBCS: IbcRecord[] = Array.from({ length: 120 }, (_, idx) => {
    const num = idx + 1;
    const id = `IBC-${String(num).padStart(3, '0')}`;
    const size = SIZES[idx % SIZES.length];
    const compat = COMPAT_GROUPS[idx % COMPAT_GROUPS.length];

    // Deterministic realistic status distribution across 120 IBCs:
    // ~48 Available, ~34 In Use, ~12 Reserved, ~14 Cleaning (90-min post-compression), ~7 Under Inspection, ~5 Maintenance
    let status: IbcStatus = 'Available';
    if (idx < 34) status = 'In Use';
    else if (idx < 46) status = 'Reserved';
    else if (idx < 60) status = 'Cleaning';
    else if (idx < 67) status = 'Under Inspection';
    else if (idx < 72) status = 'Maintenance';
    else status = 'Available';

    const activePair = ACTIVE_PAIRS[idx % ACTIVE_PAIRS.length];
    const isCleaning = status === 'Cleaning';
    const remainingMins = isCleaning ? 15 + ((idx * 13) % 72) : undefined;

    const location =
        status === 'Available'
            ? `IBC Clean Staging Rack ${String((idx % 8) + 1).padStart(2, '0')}`
            : status === 'Cleaning'
              ? `IBC Wash Bay ${String((idx % 4) + 1).padStart(2, '0')} (Post-Compression CIP)`
              : status === 'Under Inspection'
                ? 'QA Swab & Release Bay'
                : status === 'Maintenance'
                  ? 'Engineering Seal & Valve Workshop'
                  : status === 'Reserved'
                    ? 'Granulation Staging Zone'
                    : activePair.location;

    const currentSection =
        status === 'Cleaning'
            ? 'IBC Wash Bay'
            : status === 'Available' || status === 'Under Inspection' || status === 'Maintenance'
              ? 'IBC Staging'
              : status === 'Reserved'
                ? 'granulation'
                : activePair.section;

    const assignedBatchCode = status === 'In Use' || status === 'Reserved' ? activePair.batchCode : null;
    const assignedProductName = status === 'In Use' || status === 'Reserved' ? activePair.productName : null;

    const nextAvailableTime =
        status === 'Available'
            ? 'Ready Now'
            : status === 'Cleaning'
              ? `In ${remainingMins} min (90m cycle)`
              : status === 'Under Inspection'
                ? 'Today 17:45 (Pending QA Swab)'
                : status === 'Maintenance'
                  ? '2026-12-20 08:00'
                  : 'After Compression + 90m Clean';

    return {
        id,
        ibcCode: `${id}-${size}`,
        size,
        status,
        currentLocation: location,
        currentSection,
        assignedBatchId: assignedBatchCode,
        assignedBatchCode,
        assignedProductName,
        compatibilityGroup: compat,
        compatibleProductTypes:
            compat === 'Beta-Lactam Dedicated'
                ? ['Amoxicillin PFS', 'Amoxicillin Caps']
                : compat === 'High-Potency Containment'
                  ? ['Atorvastatin FC', 'Montelukast']
                  : ['Metformin', 'Paracetamol', 'Ibuprofen', 'Losartan', 'Ciprofloxacin'],
        lastCleaningAt: `2026-12-${String(15 + (idx % 3)).padStart(2, '0')} ${String(7 + (idx % 12)).padStart(2, '0')}:30`,
        cleaningStartedAt: isCleaning ? '2026-12-18 15:40' : null,
        cleaningDurationMinutes: 90,
        cleaningRemainingMinutes: remainingMins,
        nextAvailableTime,
        postCompressionCleanRequired: true,
        timeline: [
            {
                id: `${id}-TL-1`,
                timestamp: '2026-12-18 15:40',
                status,
                location,
                batchCode: assignedBatchCode ?? undefined,
                notes: isCleaning
                    ? 'Docked at CIP Wash Bay immediately after Compression discharge; mandatory 90-minute wash cycle active.'
                    : status === 'In Use'
                      ? `Assigned to ${assignedBatchCode} (Granulation → Blending → Compression continuous IBC assignment).`
                      : status === 'Available'
                        ? 'QA swab passed after 90-minute post-compression cleaning; released to Clean Staging.'
                        : `Status updated to ${status}.`,
                operator: idx % 2 === 0 ? 'Md. Ashraful Alam' : 'Sharmin Akter',
            },
            {
                id: `${id}-TL-2`,
                timestamp: '2026-12-18 09:15',
                status: 'In Use',
                location: 'Compression Suite',
                batchCode: 'B-2026-1142',
                notes: 'Completed compression discharge without cross-contamination events.',
                operator: 'Sohel Rana',
            },
            {
                id: `${id}-TL-3`,
                timestamp: '2026-12-17 19:00',
                status: 'Available',
                location: 'IBC Clean Staging Rack',
                notes: 'Post-cleaning QA visual & TOC swab release approved.',
                operator: 'Dr. Nusrat Jahan (QA)',
            },
        ],
        cleaningHistory: [
            {
                id: `${id}-CLN-1`,
                startedAt: '2026-12-17 17:10',
                completedAt: '2026-12-17 18:40',
                durationMinutes: 90,
                previousBatchCode: 'B-2026-1118',
                previousProductName: 'Metformin HCl 500mg',
                cleaningMethod: 'CIP Automated Wash',
                qaVerifiedBy: 'Dr. Nusrat Jahan',
                result: isCleaning ? 'Pending Swab' : 'Passed',
            },
            {
                id: `${id}-CLN-2`,
                startedAt: '2026-12-15 11:00',
                completedAt: '2026-12-15 12:30',
                durationMinutes: 90,
                previousBatchCode: 'B-2026-1074',
                previousProductName: 'Paracetamol 500mg',
                cleaningMethod: 'CIP Automated Wash',
                qaVerifiedBy: 'Farhana Yasmin',
                result: 'Passed',
            },
        ],
        assignmentHistory: [
            {
                id: `${id}-ASN-1`,
                batchCode: assignedBatchCode ?? 'B-2026-1142',
                productName: assignedProductName ?? 'Paracetamol 500mg',
                assignedAt: '2026-12-18 06:30',
                releasedAt: status === 'Available' ? '2026-12-18 14:10' : undefined,
                stagesCovered: 'Granulation → Blending → Compression',
            },
            {
                id: `${id}-ASN-2`,
                batchCode: 'B-2026-1118',
                productName: 'Metformin HCl 500mg',
                assignedAt: '2026-12-16 14:00',
                releasedAt: '2026-12-17 17:00',
                stagesCovered: 'Granulation → Pre-Blend → Final Blend → Compression',
            },
        ],
    };
});
