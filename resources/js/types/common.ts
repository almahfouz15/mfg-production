export type ProductionSectionId =
    | 'dispensing'
    | 'granulation'
    | 'blending'
    | 'compression'
    | 'coating'
    | 'sugar-preparation';

export type StageType =
    | 'Dispensing'
    | 'Sugar Preparation'
    | 'Wet Granulation'
    | 'Dry Granulation'
    | 'Pre-Blending'
    | 'Final Blending'
    | 'Compression'
    | 'Coating';

export type PriorityLevel = 'Urgent' | 'High' | 'Normal' | 'Low';

export type BatchStatus =
    | 'Completed'
    | 'In Progress'
    | 'Pending'
    | 'Delayed'
    | 'On Hold';

export type IbcSize = '50L' | '100L' | '150L' | '300L' | '500L' | '1000L' | '1500L';

export type IbcStatus =
    | 'Available'
    | 'Reserved'
    | 'In Use'
    | 'Cleaning'
    | 'Under Inspection'
    | 'Maintenance';

export type MachineStatus = 'Running' | 'Idle' | 'Maintenance' | 'Breakdown';

export type QaStatus = 'Pending QA' | 'Released' | 'Rejected' | 'Under Test';

export type AlertSeverity = 'critical' | 'warning' | 'info';

export type AlertCategory =
    | 'Raw Material Shortage'
    | 'Urgent Batch'
    | 'Machine Breakdown'
    | 'IBC Shortage'
    | 'Delayed Production'
    | 'Sugar QA Pending';

export interface AlertItem {
    id: string;
    category: AlertCategory;
    severity: AlertSeverity;
    title: string;
    description: string;
    referenceId: string;
    referenceUrl: string;
    section?: ProductionSectionId;
    timestamp: string;
    acknowledged?: boolean;
}

export interface NotificationItem {
    id: string;
    title: string;
    message: string;
    severity: AlertSeverity;
    timeAgo: string;
    read: boolean;
    href: string;
}

export interface BreadcrumbItem {
    label: string;
    href?: string;
}
