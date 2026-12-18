import { BATCHES } from '@/data/batches';
import { IBCS } from '@/data/ibcs';
import { MACHINES } from '@/data/machines';
import {
    BATCH_MATERIAL_CONSUMPTIONS,
    RAW_MATERIALS,
    SHORTAGE_ALERTS,
    STOCK_MOVEMENTS,
    WAREHOUSES,
    WAREHOUSE_STOCK_LOTS,
} from '@/data/materials';
import { PRODUCTS } from '@/data/products';
import {
    BOTTLENECK_WARNINGS,
    SCHEDULE_BLOCKS,
    SCHEDULE_CONFLICTS,
    SCHEDULE_VERSIONS,
} from '@/data/scheduler';
import { RAW_SUGAR_LOTS, SUGAR_PROCESS_BATCHES } from '@/data/sugar';
import {
    ACTIVITY_LOGS,
    DASHBOARD_ALERTS,
    DASHBOARD_DAILY_TREND,
    INITIAL_NOTIFICATIONS,
    INITIAL_SETTINGS,
    ROLE_PERMISSIONS,
    SECTION_WORKLOAD_DATA,
    USERS,
} from '@/data/admin';
import type { ProductionSectionId } from '@/types';

/**
 * Frontend Service Abstraction Layer
 * ----------------------------------
 * Isolates all mock-data access behind clean domain methods so future Laravel
 * controllers / API endpoints can replace these getters page-by-page.
 */
export const erpService = {
    // Dashboard
    getDashboardSummary() {
        const totalBatches = BATCHES.length;
        const completedBatches = BATCHES.filter((b) => b.status === 'Completed').length;
        const inProgressBatches = BATCHES.filter((b) => b.status === 'In Progress').length;
        const pendingBatches = BATCHES.filter((b) => b.status === 'Pending').length;
        const delayedBatches = BATCHES.filter((b) => b.status === 'Delayed').length;
        const urgentBatches = BATCHES.filter((b) => b.priority === 'Urgent' && b.status !== 'Completed').length;

        const targetQtyKg = BATCHES.reduce((sum, b) => sum + b.quantityKg, 0);
        const actualQtyKg = BATCHES.reduce((sum, b) => sum + Math.round((b.quantityKg * b.progressPct) / 100), 0);

        return {
            productionOverview: {
                totalBatches,
                completedBatches,
                inProgressBatches,
                pendingBatches,
                delayedBatches,
                urgentBatches,
            },
            achievement: {
                completedBatches,
                totalBatches,
                batchCompletionPct: (completedBatches / totalBatches) * 100,
                actualQtyKg,
                targetQtyKg,
                qtyCompletionPct: (actualQtyKg / targetQtyKg) * 100,
            },
            todayProduction: {
                dailyTargetBatches: 48,
                actualBatches: 36,
                dailyTargetKg: 21800,
                actualAchievementKg: 16890,
                remainingKg: 4910,
                completionPct: 77.5,
            },
            machineOverview: {
                running: MACHINES.filter((m) => m.status === 'Running').length,
                idle: MACHINES.filter((m) => m.status === 'Idle').length,
                maintenance: MACHINES.filter((m) => m.status === 'Maintenance').length,
                breakdown: MACHINES.filter((m) => m.status === 'Breakdown').length,
                total: MACHINES.length,
            },
            ibcOverview: {
                available: IBCS.filter((i) => i.status === 'Available').length,
                inUse: IBCS.filter((i) => i.status === 'In Use' || i.status === 'Reserved').length,
                cleaning: IBCS.filter((i) => i.status === 'Cleaning').length,
                underInspection: IBCS.filter((i) => i.status === 'Under Inspection').length,
                maintenance: IBCS.filter((i) => i.status === 'Maintenance').length,
                total: IBCS.length,
            },
            dailyTrend: DASHBOARD_DAILY_TREND,
            sectionWorkload: SECTION_WORKLOAD_DATA,
            alerts: DASHBOARD_ALERTS,
        };
    },

    // Products
    getProducts: () => PRODUCTS,
    getProductById: (id: string) => PRODUCTS.find((p) => p.id === id) ?? PRODUCTS[0],

    // IBCs
    getIbcs: () => IBCS,
    getIbcById: (id: string) => IBCS.find((i) => i.id === id) ?? IBCS[0],

    // Machines
    getMachines: () => MACHINES,
    getMachineById: (id: string) => MACHINES.find((m) => m.id === id) ?? MACHINES[0],
    getMachinesBySection: (sectionId: ProductionSectionId) =>
        MACHINES.filter((m) => m.sectionId === sectionId),

    // Raw Materials & Warehouses
    getRawMaterials: () => RAW_MATERIALS,
    getWarehouses: () => WAREHOUSES,
    getWarehouseLots: () => WAREHOUSE_STOCK_LOTS,
    getStockMovements: () => STOCK_MOVEMENTS,
    getBatchMaterialConsumptions: () => BATCH_MATERIAL_CONSUMPTIONS,
    getShortageAlerts: () => SHORTAGE_ALERTS,

    // Sugar Preparation
    getRawSugarLots: () => RAW_SUGAR_LOTS,
    getSugarProcessBatches: () => SUGAR_PROCESS_BATCHES,

    // Batches
    getBatches: () => BATCHES,
    getBatchById: (id: string) => BATCHES.find((b) => b.id === id || b.batchCode === id) ?? BATCHES[0],
    getSectionBatches: (sectionId: ProductionSectionId) =>
        BATCHES.filter(
            (b) =>
                b.currentSectionId === sectionId ||
                b.stages.some((s) => s.sectionId === sectionId && s.status !== 'Skipped')
        ),

    // Scheduler
    getScheduleVersions: () => SCHEDULE_VERSIONS,
    getScheduleBlocks: () => SCHEDULE_BLOCKS,
    getScheduleConflicts: () => SCHEDULE_CONFLICTS,
    getBottleneckWarnings: () => BOTTLENECK_WARNINGS,

    // Admin & Notifications
    getNotifications: () => INITIAL_NOTIFICATIONS,
    getUsers: () => USERS,
    getRolePermissions: () => ROLE_PERMISSIONS,
    getActivityLogs: () => ACTIVITY_LOGS,
    getSettings: () => INITIAL_SETTINGS,

    // Global Search helper
    globalSearch(query: string) {
        const q = query.trim().toLowerCase();
        if (!q) return [];
        const results: Array<{ type: string; title: string; subtitle: string; href: string }> = [];

        BATCHES.filter(
            (b) => b.batchCode.toLowerCase().includes(q) || b.productName.toLowerCase().includes(q)
        )
            .slice(0, 5)
            .forEach((b) =>
                results.push({
                    type: 'Batch',
                    title: `${b.batchCode} — ${b.productName}`,
                    subtitle: `${b.status} • ${b.currentStage}`,
                    href: `/batches/${b.id}`,
                })
            );

        PRODUCTS.filter(
            (p) => p.code.toLowerCase().includes(q) || p.name.toLowerCase().includes(q)
        )
            .slice(0, 4)
            .forEach((p) =>
                results.push({
                    type: 'Product',
                    title: `${p.code} — ${p.name}`,
                    subtitle: `${p.productType} • ${p.granulationType} • IBC ${p.requiredIbcSize}`,
                    href: `/products/${p.id}`,
                })
            );

        MACHINES.filter(
            (m) => m.machineCode.toLowerCase().includes(q) || m.name.toLowerCase().includes(q)
        )
            .slice(0, 4)
            .forEach((m) =>
                results.push({
                    type: 'Machine',
                    title: `${m.machineCode} — ${m.name}`,
                    subtitle: `${m.sectionLabel} • ${m.status}`,
                    href: `/machines/${m.id}`,
                })
            );

        IBCS.filter((i) => i.ibcCode.toLowerCase().includes(q))
            .slice(0, 4)
            .forEach((i) =>
                results.push({
                    type: 'IBC',
                    title: i.ibcCode,
                    subtitle: `${i.status} • ${i.currentLocation}`,
                    href: `/ibcs/${i.id}`,
                })
            );

        RAW_MATERIALS.filter(
            (r) => r.code.toLowerCase().includes(q) || r.name.toLowerCase().includes(q)
        )
            .slice(0, 3)
            .forEach((r) =>
                results.push({
                    type: 'Material',
                    title: `${r.code} — ${r.name}`,
                    subtitle: `Avail: ${r.availableQty} ${r.unit} • ${r.shortageStatus}`,
                    href: '/raw-materials',
                })
            );

        return results.slice(0, 12);
    },
};
