import { Badge } from '@/Components/ui/badge';

const VARIANT_MAP: Record<
    string,
    { variant: 'default' | 'secondary' | 'success' | 'warning' | 'destructive' | 'purple' | 'outline'; dot?: string }
> = {
    // Success / Ready / Released
    Completed: { variant: 'success', dot: 'bg-emerald-500' },
    Available: { variant: 'success', dot: 'bg-emerald-500' },
    Released: { variant: 'success', dot: 'bg-emerald-500' },
    Ready: { variant: 'success', dot: 'bg-emerald-500' },
    Adequate: { variant: 'success', dot: 'bg-emerald-500' },
    Approved: { variant: 'success', dot: 'bg-emerald-500' },
    Passed: { variant: 'success', dot: 'bg-emerald-500' },
    Active: { variant: 'success', dot: 'bg-emerald-500' },
    Consumed: { variant: 'success', dot: 'bg-emerald-500' },

    // Running / In Progress / Info
    'In Progress': { variant: 'default', dot: 'bg-blue-600' },
    Running: { variant: 'default', dot: 'bg-blue-600' },
    'In Use': { variant: 'default', dot: 'bg-blue-600' },
    Issued: { variant: 'default', dot: 'bg-blue-600' },
    Scheduled: { variant: 'default', dot: 'bg-blue-600' },
    PFS: { variant: 'purple' },

    // Warning / Pending / Cleaning / Inspection / High
    Pending: { variant: 'secondary', dot: 'bg-slate-400' },
    Idle: { variant: 'secondary', dot: 'bg-slate-400' },
    Normal: { variant: 'secondary' },
    Low: { variant: 'outline' },
    Inactive: { variant: 'secondary' },
    Archived: { variant: 'secondary' },
    Reserved: { variant: 'purple', dot: 'bg-indigo-500' },
    Cleaning: { variant: 'warning', dot: 'bg-amber-500' },
    'Under Inspection': { variant: 'warning', dot: 'bg-amber-500' },
    'Pending QA': { variant: 'warning', dot: 'bg-amber-500' },
    'Under Test': { variant: 'warning', dot: 'bg-amber-500' },
    'Sugar QA Pending': { variant: 'warning', dot: 'bg-amber-500' },
    Maintenance: { variant: 'warning', dot: 'bg-amber-500' },
    'Low Stock': { variant: 'warning', dot: 'bg-amber-500' },
    Partial: { variant: 'warning', dot: 'bg-amber-500' },
    'Pending Approval': { variant: 'warning', dot: 'bg-amber-500' },
    'Pending Swab': { variant: 'warning', dot: 'bg-amber-500' },
    High: { variant: 'warning' },
    Validation: { variant: 'purple' },

    // Critical / Delayed / Breakdown / Urgent / Shortage
    Urgent: { variant: 'destructive', dot: 'bg-red-600' },
    Delayed: { variant: 'destructive', dot: 'bg-red-600' },
    Breakdown: { variant: 'destructive', dot: 'bg-red-600' },
    Shortage: { variant: 'destructive', dot: 'bg-red-600' },
    'Critical Shortage': { variant: 'destructive', dot: 'bg-red-600' },
    Rejected: { variant: 'destructive', dot: 'bg-red-600' },
    'On Hold': { variant: 'destructive', dot: 'bg-red-600' },
    Conflict: { variant: 'destructive', dot: 'bg-red-600' },
};

interface StatusBadgeProps {
    status: string;
    showDot?: boolean;
    className?: string;
}

export function StatusBadge({ status, showDot = true, className }: StatusBadgeProps) {
    const config = VARIANT_MAP[status] ?? { variant: 'secondary' as const };
    return (
        <Badge variant={config.variant} className={className}>
            {showDot && config.dot && <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />}
            {status}
        </Badge>
    );
}
