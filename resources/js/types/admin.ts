export type RoleName =
    | 'Admin'
    | 'Production Planner'
    | 'Section Supervisor'
    | 'Warehouse Operator'
    | 'QA/QC'
    | 'Management Viewer';

export interface UserRecord {
    id: string;
    name: string;
    email: string;
    employeeId: string;
    role: RoleName;
    department: string;
    assignedSections: string[];
    status: 'Active' | 'Inactive';
    lastActive: string;
}

export interface RolePermission {
    role: RoleName;
    description: string;
    userCount: number;
    permissions: {
        dashboard: boolean;
        productsManage: boolean;
        ibcManage: boolean;
        machineManage: boolean;
        warehouseManage: boolean;
        sectionOperate: boolean;
        batchPlan: boolean;
        schedulerApprove: boolean;
        qaRelease: boolean;
        reportsExport: boolean;
        usersAdmin: boolean;
        settingsManage: boolean;
    };
}

export interface ActivityLog {
    id: string;
    user: string;
    userRole: RoleName;
    action: 'Created' | 'Updated' | 'Approved' | 'Rejected' | 'Issued' | 'Released' | 'Assigned' | 'Flagged Delay';
    module:
        | 'Batch Planning'
        | 'Intelligent Scheduler'
        | 'IBC Management'
        | 'Machine Management'
        | 'Raw Materials'
        | 'Sugar Preparation'
        | 'Product Routing'
        | 'Users & Roles'
        | 'Settings';
    timestamp: string;
    recordReference: string;
    changeSummary: string;
}

export interface SystemSettings {
    plantName: string;
    plantCode: string;
    timezone: string;
    monthlyBatchTarget: number;
    dailyBatchTarget: number;
    ibcPostCompressionCleanMinutes: number;
    shifts: {
        id: string;
        name: string;
        startTime: string;
        endTime: string;
        active: boolean;
    }[];
    sections: {
        id: string;
        name: string;
        supervisor: string;
        active: boolean;
        defaultShiftCapacity: number;
    }[];
    workingDays: string[];
    notifications: {
        rawMaterialShortage: boolean;
        machineBreakdown: boolean;
        ibcCleaningOverdue: boolean;
        sugarQaPending: boolean;
        urgentBatchDelay: boolean;
        scheduleApprovalRequired: boolean;
    };
    preferences: {
        compactTableDensity: boolean;
        autoRefreshDashboardSec: number;
        defaultScheduleHorizonDays: number;
        requireHumanScheduleApproval: boolean;
    };
}
