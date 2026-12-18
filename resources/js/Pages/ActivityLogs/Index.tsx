import * as React from 'react';
import { type LegacyColumnDef } from '@tanstack/react-table/legacy';
import { History } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { DataTable } from '@/Components/shared/DataTable';
import { PageHeader } from '@/Components/shared/PageHeader';
import { Badge } from '@/Components/ui/badge';
import { Card } from '@/Components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { erpService } from '@/services/erpService';
import type { ActivityLog } from '@/types';

export default function ActivityLogsIndex() {
    const logs = React.useMemo(() => erpService.getActivityLogs(), []);
    const [moduleFilter, setModuleFilter] = React.useState('all');

    const filteredLogs = React.useMemo(
        () =>
            logs.filter((l) => (moduleFilter === 'all' ? true : l.module === moduleFilter)),
        [logs, moduleFilter]
    );

    const modules = Array.from(new Set(logs.map((l) => l.module)));

    const columns: LegacyColumnDef<ActivityLog>[] = [
        {
            accessorKey: 'timestamp',
            header: 'Timestamp',
            cell: ({ row }) => (
                <span className="font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                    {row.original.timestamp}
                </span>
            ),
        },
        {
            accessorKey: 'user',
            header: 'User',
            cell: ({ row }) => (
                <div>
                    <p className="font-medium text-slate-900">{row.original.user}</p>
                    <p className="text-[11px] text-slate-500">{row.original.userRole}</p>
                </div>
            ),
        },
        {
            accessorKey: 'action',
            header: 'Action',
            cell: ({ row }) => <Badge variant="outline">{row.original.action}</Badge>,
        },
        {
            accessorKey: 'module',
            header: 'Module',
            cell: ({ row }) => <Badge variant="secondary">{row.original.module}</Badge>,
        },
        {
            accessorKey: 'recordReference',
            header: 'Record Ref',
            cell: ({ row }) => (
                <span className="font-mono text-xs font-semibold text-blue-700">
                    {row.original.recordReference}
                </span>
            ),
        },
        {
            accessorKey: 'changeSummary',
            header: 'Change Summary',
            cell: ({ row }) => (
                <span className="text-xs text-slate-700">{row.original.changeSummary}</span>
            ),
        },
    ];

    return (
        <AppLayout
            title="Activity Logs"
            breadcrumbs={[{ label: 'Planning & Management' }, { label: 'Activity Logs' }]}
        >
            <div className="space-y-5">
                <PageHeader
                    title="GMP Operational Audit Trail & Activity Logs"
                    subtitle="Immutable chronological audit log of planner, supervisor, warehouse, and QA actions across all ERP modules."
                    ruleBadge={
                        <Badge variant="outline" className="text-[11px]">
                            <History className="h-3 w-3" />
                            21 CFR Part 11 Ready Structure
                        </Badge>
                    }
                />

                <Card className="p-4">
                    <DataTable
                        data={filteredLogs}
                        columns={columns}
                        searchPlaceholder="Search user, record ref, change summary..."
                        toolbarExtra={
                            <Select value={moduleFilter} onValueChange={setModuleFilter}>
                                <SelectTrigger className="h-9 w-[190px] text-xs">
                                    <SelectValue placeholder="All Modules" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Modules</SelectItem>
                                    {modules.map((m) => (
                                        <SelectItem key={m} value={m}>
                                            {m}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        }
                        renderMobileCard={(log) => (
                            <Card className="p-3 space-y-1.5">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono text-xs font-semibold text-blue-700">
                                        {log.recordReference}
                                    </span>
                                    <Badge variant="outline">{log.action}</Badge>
                                </div>
                                <p className="text-xs text-slate-800">{log.changeSummary}</p>
                                <p className="text-[11px] text-slate-500">
                                    {log.user} • {log.module} • {log.timestamp}
                                </p>
                            </Card>
                        )}
                    />
                </Card>
            </div>
        </AppLayout>
    );
}
