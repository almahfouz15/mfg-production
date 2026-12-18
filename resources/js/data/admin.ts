import type {
    ActivityLog,
    AlertItem,
    NotificationItem,
    RolePermission,
    SystemSettings,
    UserRecord,
} from '@/types';

export const DASHBOARD_DAILY_TREND = [
    { date: 'Dec 09', targetBatches: 42, actualBatches: 39, targetUnitsM: 28.5, actualUnitsM: 26.8 },
    { date: 'Dec 10', targetBatches: 44, actualBatches: 43, targetUnitsM: 29.8, actualUnitsM: 29.1 },
    { date: 'Dec 11', targetBatches: 45, actualBatches: 41, targetUnitsM: 30.2, actualUnitsM: 27.9 },
    { date: 'Dec 12', targetBatches: 42, actualBatches: 44, targetUnitsM: 28.0, actualUnitsM: 29.4 },
    { date: 'Dec 13', targetBatches: 40, actualBatches: 38, targetUnitsM: 26.5, actualUnitsM: 25.2 },
    { date: 'Dec 14', targetBatches: 36, actualBatches: 35, targetUnitsM: 24.0, actualUnitsM: 23.6 },
    { date: 'Dec 15', targetBatches: 45, actualBatches: 46, targetUnitsM: 30.5, actualUnitsM: 31.1 },
    { date: 'Dec 16', targetBatches: 46, actualBatches: 43, targetUnitsM: 31.0, actualUnitsM: 29.2 },
    { date: 'Dec 17', targetBatches: 48, actualBatches: 45, targetUnitsM: 32.4, actualUnitsM: 30.7 },
    { date: 'Dec 18', targetBatches: 48, actualBatches: 36, targetUnitsM: 32.0, actualUnitsM: 24.8 },
];

export const SECTION_WORKLOAD_DATA = [
    { section: 'Dispensing', running: 18, pending: 29, completed: 148, capacityPct: 82 },
    { section: 'Granulation', running: 26, pending: 38, completed: 134, capacityPct: 89 },
    { section: 'Blending', running: 22, pending: 31, completed: 142, capacityPct: 79 },
    { section: 'Compression', running: 31, pending: 44, completed: 138, capacityPct: 94 },
    { section: 'Coating', running: 19, pending: 24, completed: 121, capacityPct: 76 },
    { section: 'Sugar Prep', running: 12, pending: 19, completed: 88, capacityPct: 86 },
];

export const DASHBOARD_ALERTS: AlertItem[] = [
    {
        id: 'ALT-01',
        category: 'Machine Breakdown',
        severity: 'critical',
        title: 'Korsch XL200 Press 04 & Gerteis Compactor 02 Breakdown',
        description: '2 critical production machines down; 7 urgent/high batches require schedule re-routing.',
        referenceId: 'MCH-CMP-04',
        referenceUrl: '/machines/MCH-CMP-04',
        section: 'compression',
        timestamp: '14 mins ago',
    },
    {
        id: 'ALT-02',
        category: 'Raw Material Shortage',
        severity: 'critical',
        title: 'Critical API Shortage: Cefixime & Amoxicillin Compacted',
        description: 'API-CEF-100 (310 kg avail vs 560 kg req) and API-AMX-250 below safety stock; blocking 5 batches.',
        referenceId: 'MAT-005',
        referenceUrl: '/raw-materials',
        section: 'dispensing',
        timestamp: '28 mins ago',
    },
    {
        id: 'ALT-03',
        category: 'Sugar QA Pending',
        severity: 'warning',
        title: 'Processed Sugar Lot SUG-2026-091 Pending QA Release',
        description: '389.2 kg dried milled sugar ready in Processed Sugar WH awaiting QA moisture/particle sign-off for PFS dispensing.',
        referenceId: 'SUG-2026-091',
        referenceUrl: '/sections/sugar-preparation',
        section: 'sugar-preparation',
        timestamp: '42 mins ago',
    },
    {
        id: 'ALT-04',
        category: 'IBC Shortage',
        severity: 'warning',
        title: '1000L Beta-Lactam IBC Pool Tight (14 IBCs in 90-min CIP Clean)',
        description: 'Only 2 dedicated 1000L Beta-Lactam IBCs currently Available; 4 entering post-compression 90m wash.',
        referenceId: 'IBC-WASH',
        referenceUrl: '/ibcs',
        section: 'granulation',
        timestamp: '55 mins ago',
    },
    {
        id: 'ALT-05',
        category: 'Urgent Batch',
        severity: 'critical',
        title: 'Urgent Batch B-2026-1193 Blocked at Dispensing',
        description: 'Cefixime PFS 100mg (due Dec 19 12:00) flagged Urgent with material shortage hold.',
        referenceId: 'B-2026-1193',
        referenceUrl: '/batches/B-2026-1193',
        section: 'dispensing',
        timestamp: '1 hr ago',
    },
    {
        id: 'ALT-06',
        category: 'Delayed Production',
        severity: 'warning',
        title: '52 Monthly Batches Delayed (>45 min behind target)',
        description: 'Primary causes: Compression Press 04 breakdown, Opadry filter change, and Dry Granulation queue.',
        referenceId: 'BATCH-DELAYED',
        referenceUrl: '/batches',
        timestamp: '1 hr 15m ago',
    },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
    { id: 'NTF-1', title: 'Schedule v3 Pending Human Approval', message: 'Intelligent Scheduler generated SCHED-2026.12.18-v3 resolving 2 breakdown bottlenecks.', severity: 'info', timeAgo: '8m ago', read: false, href: '/scheduler' },
    { id: 'NTF-2', title: 'Machine Breakdown: Korsch XL200 Press 04', message: 'Main turret drive fault reported by Compression Shift B supervisor.', severity: 'critical', timeAgo: '14m ago', read: false, href: '/machines/MCH-CMP-04' },
    { id: 'NTF-3', title: 'Sugar Lot SUG-2026-091 Ready for QA', message: 'Separate drying completed at 0.18% moisture; awaiting QA release for PFS dispensing.', severity: 'warning', timeAgo: '42m ago', read: false, href: '/sections/sugar-preparation' },
    { id: 'NTF-4', title: 'IBC-048-1000L Completed 90m Cleaning', message: 'CIP cycle finished; ready for QA swab verification before release.', severity: 'info', timeAgo: '1h ago', read: true, href: '/ibcs' },
    { id: 'NTF-5', title: 'API-CEF-100 Below Reorder Level', message: 'Available balance dropped to 310 kg (Reorder: 500 kg).', severity: 'critical', timeAgo: '2h ago', read: true, href: '/raw-materials' },
];

export const USERS: UserRecord[] = [
    { id: 'USR-01', name: 'Tanvir Ahmed', email: 'tanvir.ahmed@pharmaplan.erp', employeeId: 'EMP-1004', role: 'Production Planner', department: 'PPC & Scheduling', assignedSections: ['All Sections'], status: 'Active', lastActive: 'Online now' },
    { id: 'USR-02', name: 'Dr. Nusrat Jahan', email: 'nusrat.jahan@pharmaplan.erp', employeeId: 'EMP-1011', role: 'QA/QC', department: 'Quality Assurance', assignedSections: ['Dispensing', 'Sugar Preparation', 'IBC QA'], status: 'Active', lastActive: '5m ago' },
    { id: 'USR-03', name: 'Eng. Tariq Mahmud', email: 'tariq.mahmud@pharmaplan.erp', employeeId: 'EMP-1019', role: 'Admin', department: 'Manufacturing IT & Eng', assignedSections: ['All Sections'], status: 'Active', lastActive: '12m ago' },
    { id: 'USR-04', name: 'Sohel Rana', email: 'sohel.rana@pharmaplan.erp', employeeId: 'EMP-1032', role: 'Section Supervisor', department: 'Compression & Coating', assignedSections: ['Compression', 'Coating'], status: 'Active', lastActive: '18m ago' },
    { id: 'USR-05', name: 'Md. Ashraful Alam', email: 'ashraful.alam@pharmaplan.erp', employeeId: 'EMP-1041', role: 'Section Supervisor', department: 'Granulation & Blending', assignedSections: ['Granulation', 'Blending'], status: 'Active', lastActive: '25m ago' },
    { id: 'USR-06', name: 'Kamrul Islam', email: 'kamrul.islam@pharmaplan.erp', employeeId: 'EMP-1048', role: 'Warehouse Operator', department: 'Raw Material Warehouse', assignedSections: ['Warehouses', 'Dispensing'], status: 'Active', lastActive: '30m ago' },
    { id: 'USR-07', name: 'Sajid Rahman', email: 'sajid.rahman@pharmaplan.erp', employeeId: 'EMP-1055', role: 'Section Supervisor', department: 'PFS Sugar Prep', assignedSections: ['Sugar Preparation', 'Dispensing'], status: 'Active', lastActive: '42m ago' },
    { id: 'USR-08', name: 'Farhana Yasmin', email: 'farhana.yasmin@pharmaplan.erp', employeeId: 'EMP-1063', role: 'QA/QC', department: 'Quality Control Lab', assignedSections: ['Warehouses', 'Sugar Preparation'], status: 'Active', lastActive: '1h ago' },
    { id: 'USR-09', name: 'Dr. Shafiqul Islam', email: 'shafiqul.islam@pharmaplan.erp', employeeId: 'EMP-1001', role: 'Management Viewer', department: 'Plant Operations VP', assignedSections: ['All Sections'], status: 'Active', lastActive: '2h ago' },
    { id: 'USR-10', name: 'Sharmin Akter', email: 'sharmin.akter@pharmaplan.erp', employeeId: 'EMP-1077', role: 'Warehouse Operator', department: 'IBC & Staging', assignedSections: ['Warehouses', 'Blending'], status: 'Active', lastActive: '3h ago' },
    { id: 'USR-11', name: 'Rashed Chowdhury', email: 'rashed.c@pharmaplan.erp', employeeId: 'EMP-1084', role: 'Warehouse Operator', department: 'Receiving & Quarantine', assignedSections: ['Warehouses'], status: 'Inactive', lastActive: '3 days ago' },
    { id: 'USR-12', name: 'Nadia Karim', email: 'nadia.karim@pharmaplan.erp', employeeId: 'EMP-1092', role: 'Production Planner', department: 'PPC & Scheduling', assignedSections: ['All Sections'], status: 'Active', lastActive: '45m ago' },
];

export const ROLE_PERMISSIONS: RolePermission[] = [
    {
        role: 'Admin',
        description: 'Full system administration, user/role governance, plant configuration, and audit oversight.',
        userCount: 2,
        permissions: { dashboard: true, productsManage: true, ibcManage: true, machineManage: true, warehouseManage: true, sectionOperate: true, batchPlan: true, schedulerApprove: true, qaRelease: true, reportsExport: true, usersAdmin: true, settingsManage: true },
    },
    {
        role: 'Production Planner',
        description: 'Creates monthly batches, configures product routings, runs Intelligent Scheduler, and submits plans for approval.',
        userCount: 4,
        permissions: { dashboard: true, productsManage: true, ibcManage: true, machineManage: true, warehouseManage: false, sectionOperate: false, batchPlan: true, schedulerApprove: true, qaRelease: false, reportsExport: true, usersAdmin: false, settingsManage: false },
    },
    {
        role: 'Section Supervisor',
        description: 'Executes and monitors assigned manufacturing sections, logs machine statuses, and manages IBC dock/wash transitions.',
        userCount: 6,
        permissions: { dashboard: true, productsManage: false, ibcManage: true, machineManage: true, warehouseManage: false, sectionOperate: true, batchPlan: false, schedulerApprove: false, qaRelease: false, reportsExport: true, usersAdmin: false, settingsManage: false },
    },
    {
        role: 'Warehouse Operator',
        description: 'Handles raw material receiving, bin transfers, batch reservation, dispensing issue, and processed sugar storage.',
        userCount: 5,
        permissions: { dashboard: true, productsManage: false, ibcManage: false, machineManage: false, warehouseManage: true, sectionOperate: false, batchPlan: false, schedulerApprove: false, qaRelease: false, reportsExport: false, usersAdmin: false, settingsManage: false },
    },
    {
        role: 'QA/QC',
        description: 'Releases quarantined raw materials, approves 90-minute post-compression IBC swab clearance, and releases PFS sugar.',
        userCount: 4,
        permissions: { dashboard: true, productsManage: false, ibcManage: true, machineManage: false, warehouseManage: true, sectionOperate: false, batchPlan: false, schedulerApprove: false, qaRelease: true, reportsExport: true, usersAdmin: false, settingsManage: false },
    },
    {
        role: 'Management Viewer',
        description: 'Read-only executive visibility into KPI achievement, utilization analytics, and schedule status.',
        userCount: 3,
        permissions: { dashboard: true, productsManage: false, ibcManage: false, machineManage: false, warehouseManage: false, sectionOperate: false, batchPlan: false, schedulerApprove: false, qaRelease: false, reportsExport: true, usersAdmin: false, settingsManage: false },
    },
];

export const ACTIVITY_LOGS: ActivityLog[] = [
    { id: 'LOG-01', user: 'Tanvir Ahmed', userRole: 'Production Planner', action: 'Created', module: 'Intelligent Scheduler', timestamp: '2026-12-18 15:32:10', recordReference: 'SCHED-2026.12.18-v3', changeSummary: 'Generated draft schedule v3 with breakdown re-routing for GRN-RLC-06 and CMP-KIL-04' },
    { id: 'LOG-02', user: 'Sohel Rana', userRole: 'Section Supervisor', action: 'Updated', module: 'Machine Management', timestamp: '2026-12-18 15:18:44', recordReference: 'MCH-CMP-04', changeSummary: 'Changed status from Running to Breakdown (Turret torque sensor fault)' },
    { id: 'LOG-03', user: 'Dr. Nusrat Jahan', userRole: 'QA/QC', action: 'Released', module: 'Sugar Preparation', timestamp: '2026-12-18 14:40:12', recordReference: 'SUG-2026-089', changeSummary: 'Approved QA release (Moisture 0.16%, D90 145µm); enabled PFS dispensing for B-2026-1185' },
    { id: 'LOG-04', user: 'Kamrul Islam', userRole: 'Warehouse Operator', action: 'Issued', module: 'Raw Materials', timestamp: '2026-12-18 14:20:05', recordReference: 'MOV-101 / B-2026-1184', changeSummary: 'Issued 250 kg Metformin HCl USP (Lot MET-2611-A1) to Dispensing Booth 01' },
    { id: 'LOG-05', user: 'Md. Ashraful Alam', userRole: 'Section Supervisor', action: 'Assigned', module: 'IBC Management', timestamp: '2026-12-18 13:55:29', recordReference: 'IBC-001-50L', changeSummary: 'Docked IBC-001-50L to Granulation RMG-01 for batch B-2026-1178' },
    { id: 'LOG-06', user: 'Nadia Karim', userRole: 'Production Planner', action: 'Flagged Delay', module: 'Batch Planning', timestamp: '2026-12-18 13:12:00', recordReference: 'B-2026-1193', changeSummary: 'Marked batch Delayed (+210 min) due to API-CEF-100 available stock deficit' },
    { id: 'LOG-07', user: 'Dr. Nusrat Jahan', userRole: 'QA/QC', action: 'Released', module: 'IBC Management', timestamp: '2026-12-18 12:45:18', recordReference: 'IBC-074-1500L', changeSummary: 'Verified 90-minute post-compression CIP wash & TOC swab; changed status to Available' },
    { id: 'LOG-08', user: 'Tanvir Ahmed', userRole: 'Production Planner', action: 'Updated', module: 'Product Routing', timestamp: '2026-12-18 11:30:40', recordReference: 'PRD-004 (FG-AMX-250P)', changeSummary: 'Confirmed 2-step blending & mandatory QA-released Sugar Preparation prior to PFS Dispensing' },
    { id: 'LOG-09', user: 'Eng. Tariq Mahmud', userRole: 'Admin', action: 'Updated', module: 'Settings', timestamp: '2026-12-18 10:05:11', recordReference: 'SYS-IBC-CLEAN', changeSummary: 'Verified mandatory post-compression IBC cleaning duration policy = 90 minutes' },
    { id: 'LOG-10', user: 'Tanvir Ahmed', userRole: 'Production Planner', action: 'Approved', module: 'Intelligent Scheduler', timestamp: '2026-12-18 08:15:00', recordReference: 'SCHED-2026.12.18-v2', changeSummary: 'Human approval granted for Shift B/C baseline production schedule' },
    { id: 'LOG-11', user: 'Sajid Rahman', userRole: 'Section Supervisor', action: 'Issued', module: 'Sugar Preparation', timestamp: '2026-12-18 07:50:22', recordReference: 'SUG-2026-092', changeSummary: 'Issued 600 kg Raw Sucrose Lot SUG-R-2611-01 to Pin Mill Hosokawa 01' },
    { id: 'LOG-12', user: 'Eng. Tariq Mahmud', userRole: 'Admin', action: 'Created', module: 'Users & Roles', timestamp: '2026-12-17 17:20:09', recordReference: 'USR-12', changeSummary: 'Added Nadia Karim as Production Planner in PPC & Scheduling' },
];

export const INITIAL_SETTINGS: SystemSettings = {
    plantName: 'MedCore Oral Solid Dosage & PFS Plant — Unit II',
    plantCode: 'PLT-OSD-02',
    timezone: 'Asia/Dhaka (UTC+06:00)',
    monthlyBatchTarget: 1300,
    dailyBatchTarget: 48,
    ibcPostCompressionCleanMinutes: 90,
    shifts: [
        { id: 'SH-A', name: 'Shift A (Morning)', startTime: '06:00', endTime: '14:00', active: true },
        { id: 'SH-B', name: 'Shift B (Evening)', startTime: '14:00', endTime: '22:00', active: true },
        { id: 'SH-C', name: 'Shift C (Night)', startTime: '22:00', endTime: '06:00', active: true },
    ],
    sections: [
        { id: 'dispensing', name: 'Dispensing', supervisor: 'Kamrul Islam', active: true, defaultShiftCapacity: 18 },
        { id: 'granulation', name: 'Granulation', supervisor: 'Md. Ashraful Alam', active: true, defaultShiftCapacity: 16 },
        { id: 'blending', name: 'Blending', supervisor: 'Md. Ashraful Alam', active: true, defaultShiftCapacity: 20 },
        { id: 'compression', name: 'Compression', supervisor: 'Sohel Rana', active: true, defaultShiftCapacity: 22 },
        { id: 'coating', name: 'Coating', supervisor: 'Sohel Rana', active: true, defaultShiftCapacity: 14 },
        { id: 'sugar-preparation', name: 'Sugar Preparation', supervisor: 'Sajid Rahman', active: true, defaultShiftCapacity: 10 },
    ],
    workingDays: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
    notifications: {
        rawMaterialShortage: true,
        machineBreakdown: true,
        ibcCleaningOverdue: true,
        sugarQaPending: true,
        urgentBatchDelay: true,
        scheduleApprovalRequired: true,
    },
    preferences: {
        compactTableDensity: true,
        autoRefreshDashboardSec: 60,
        defaultScheduleHorizonDays: 3,
        requireHumanScheduleApproval: true,
    },
};
