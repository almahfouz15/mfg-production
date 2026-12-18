import * as React from 'react';
import { Link } from '@inertiajs/react';
import { type LegacyColumnDef } from '@tanstack/react-table/legacy';
import {
    AlertTriangle,
    ArrowRight,
    Box,
    CheckCircle2,
    Clock,
    Cpu,
    Eye,
    PlayCircle,
    Sparkles,
} from 'lucide-react';
import { DataTable } from '@/Components/shared/DataTable';
import { KpiCard } from '@/Components/shared/KpiCard';
import { PageHeader } from '@/Components/shared/PageHeader';
import { StatusBadge } from '@/Components/shared/StatusBadge';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/dialog';
import { Progress } from '@/Components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import { erpService } from '@/services/erpService';
import type { Batch, ProductionSectionId } from '@/types';
import { formatNumber } from '@/lib/utils';

interface SectionWorkspaceProps {
    sectionId: ProductionSectionId;
    title: string;
    subtitle: string;
    ruleSummary: string;
    resourceNote: string;
    extraBanner?: React.ReactNode;
}

export function SectionWorkspace({
    sectionId,
    title,
    subtitle,
    ruleSummary,
    resourceNote,
    extraBanner,
}: SectionWorkspaceProps) {
    const machines = React.useMemo(
        () => erpService.getMachinesBySection(sectionId),
        [sectionId]
    );
    const allSectionBatches = React.useMemo(
        () => erpService.getSectionBatches(sectionId),
        [sectionId]
    );
    const ibcs = React.useMemo(() => erpService.getIbcs(), []);

    const [selectedBatch, setSelectedBatch] = React.useState<Batch | null>(null);

    const runningBatches = React.useMemo(
        () =>
            allSectionBatches.filter(
                (b) => b.currentSectionId === sectionId && b.status === 'In Progress'
            ),
        [allSectionBatches, sectionId]
    );
    const delayedBatches = React.useMemo(
        () =>
            allSectionBatches.filter(
                (b) => b.currentSectionId === sectionId && b.status === 'Delayed'
            ),
        [allSectionBatches, sectionId]
    );
    const pendingBatches = React.useMemo(
        () =>
            allSectionBatches.filter(
                (b) =>
                    b.status === 'Pending' ||
                    (b.currentSectionId !== sectionId &&
                        b.status !== 'Completed' &&
                        b.stages.some((s) => s.sectionId === sectionId && s.status === 'Pending'))
            ),
        [allSectionBatches, sectionId]
    );
    const completedBatches = React.useMemo(
        () =>
            allSectionBatches.filter(
                (b) =>
                    b.status === 'Completed' ||
                    b.stages.some((s) => s.sectionId === sectionId && s.status === 'Completed')
            ),
        [allSectionBatches, sectionId]
    );

    const nextRecommended = React.useMemo(() => {
        const urgentPending = pendingBatches.find((b) => b.priority === 'Urgent');
        return urgentPending ?? pendingBatches[0] ?? allSectionBatches[0];
    }, [pendingBatches, allSectionBatches]);

    const availableMachines = machines.filter((m) => m.status === 'Idle');
    const assignedMachines = machines.filter((m) => m.status === 'Running');

    const availableIbcsCount = ibcs.filter((i) => i.status === 'Available').length;
    const cleaningIbcsCount = ibcs.filter((i) => i.status === 'Cleaning').length;

    const batchColumns: LegacyColumnDef<Batch>[] = [
        {
            accessorKey: 'batchCode',
            header: 'Batch ID',
            cell: ({ row }) => (
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        setSelectedBatch(row.original);
                    }}
                    className="font-mono text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                >
                    {row.original.batchCode}
                </button>
            ),
        },
        {
            accessorKey: 'productName',
            header: 'Product',
            cell: ({ row }) => (
                <div>
                    <p className="font-medium text-slate-900">{row.original.productName}</p>
                    <p className="text-[11px] text-slate-500">
                        {row.original.productType} • {row.original.quantityKg} kg
                    </p>
                </div>
            ),
        },
        {
            accessorKey: 'priority',
            header: 'Priority',
            cell: ({ row }) => <StatusBadge status={row.original.priority} showDot={false} />,
        },
        {
            accessorKey: 'status',
            header: 'Status',
            cell: ({ row }) => <StatusBadge status={row.original.status} />,
        },
        {
            accessorKey: 'assignedMachineName',
            header: 'Assigned Machine',
            cell: ({ row }) => (
                <span className="text-xs text-slate-700">
                    {row.original.assignedMachineName ?? 'Pending Assignment'}
                </span>
            ),
        },
        {
            accessorKey: 'assignedIbcCode',
            header: 'IBC',
            cell: ({ row }) =>
                sectionId === 'coating' || sectionId === 'dispensing' ? (
                    <span className="text-[11px] text-slate-400">Not Req.</span>
                ) : row.original.assignedIbcCode ? (
                    <Badge variant="outline" className="font-mono text-[10px]">
                        {row.original.assignedIbcCode}
                    </Badge>
                ) : (
                    <span className="text-[11px] text-slate-400">
                        Req. {row.original.requiredIbcSize}
                    </span>
                ),
        },
        {
            accessorKey: 'progressPct',
            header: 'Progress',
            cell: ({ row }) => (
                <div className="w-24 space-y-1">
                    <Progress value={row.original.progressPct} className="h-1.5" />
                    <span className="text-[10px] font-medium text-slate-600 tabular-nums">
                        {row.original.progressPct}%
                    </span>
                </div>
            ),
        },
        {
            id: 'actions',
            header: '',
            enableSorting: false,
            cell: ({ row }) => (
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={(e) => {
                        e.stopPropagation();
                        setSelectedBatch(row.original);
                    }}
                    title="Inspect batch in section"
                >
                    <Eye className="h-3.5 w-3.5" />
                </Button>
            ),
        },
    ];

    return (
        <div className="space-y-5">
            <PageHeader
                title={title}
                subtitle={subtitle}
                ruleBadge={
                    <Badge variant="outline" className="text-[11px]">
                        {ruleSummary}
                    </Badge>
                }
                actions={
                    <>
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/batches">All Monthly Batches</Link>
                        </Button>
                        <Button size="sm" asChild>
                            <Link href="/scheduler">Open Scheduler</Link>
                        </Button>
                    </>
                }
            />

            {extraBanner}

            {/* KPI Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                <KpiCard
                    label="Running Batches"
                    value={runningBatches.length}
                    subtext="Active on floor"
                    icon={<PlayCircle className="h-4 w-4" />}
                    accent="blue"
                />
                <KpiCard
                    label="Pending Queue"
                    value={pendingBatches.length}
                    subtext="Scheduled upstream/ready"
                    icon={<Clock className="h-4 w-4" />}
                    accent="indigo"
                />
                <KpiCard
                    label="Completed (MTD)"
                    value={completedBatches.length}
                    subtext="Passed stage checks"
                    icon={<CheckCircle2 className="h-4 w-4" />}
                    accent="green"
                />
                <KpiCard
                    label="Delayed Ops"
                    value={delayedBatches.length}
                    subtext="Needs escalation"
                    icon={<AlertTriangle className="h-4 w-4" />}
                    accent="red"
                />
                <KpiCard
                    label="Machine Ready"
                    value={`${availableMachines.length} Idle / ${assignedMachines.length} Run`}
                    subtext={`${machines.length} total machines`}
                    icon={<Cpu className="h-4 w-4" />}
                    accent="slate"
                />
            </div>

            {/* Next Recommended Batch + Resource Availability */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <Card className="lg:col-span-2 border-blue-200 bg-blue-50/30">
                    <CardHeader className="pb-2">
                        <CardTitle className="flex items-center gap-2 text-blue-900">
                            <Sparkles className="h-4 w-4 text-blue-700" />
                            Next Recommended Batch for {title}
                        </CardTitle>
                        <CardDescription>
                            Prioritized by delivery deadline, priority level, and resource readiness
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {nextRecommended ? (
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-md border border-blue-200 bg-white p-3.5">
                                <div className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-mono text-xs font-bold text-blue-700">
                                            {nextRecommended.batchCode}
                                        </span>
                                        <StatusBadge status={nextRecommended.priority} showDot={false} />
                                        <StatusBadge status={nextRecommended.materialReadiness} />
                                    </div>
                                    <p className="text-sm font-semibold text-slate-900">
                                        {nextRecommended.productName} ({nextRecommended.quantityKg} kg)
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        Deadline: {nextRecommended.deliveryDeadline} • Required IBC:{' '}
                                        {sectionId === 'coating' || sectionId === 'dispensing'
                                            ? 'None'
                                            : nextRecommended.requiredIbcSize}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => setSelectedBatch(nextRecommended)}
                                    >
                                        Inspect
                                    </Button>
                                    <Button size="sm" asChild>
                                        <Link href={`/batches/${nextRecommended.id}`}>
                                            Open Batch
                                            <ArrowRight className="h-3.5 w-3.5" />
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <p className="text-xs text-slate-500">No pending batches in queue.</p>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="flex items-center gap-2">
                            <Box className="h-4 w-4 text-slate-600" />
                            Section Resource Availability
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2.5 text-xs">
                        <p className="text-slate-600">{resourceNote}</p>
                        <div className="grid grid-cols-2 gap-2 pt-1">
                            <div className="rounded border border-slate-200 bg-slate-50 p-2">
                                <p className="text-[10px] uppercase text-slate-500">Available IBCs</p>
                                <p className="text-sm font-bold text-emerald-700 tabular-nums">
                                    {availableIbcsCount} Ready
                                </p>
                            </div>
                            <div className="rounded border border-slate-200 bg-slate-50 p-2">
                                <p className="text-[10px] uppercase text-slate-500">90m CIP Wash</p>
                                <p className="text-sm font-bold text-amber-700 tabular-nums">
                                    {cleaningIbcsCount} Cleaning
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Section Machines Status Grid */}
            <Card>
                <CardHeader className="pb-2.5">
                    <CardTitle>Section Equipment Status ({machines.length} Machines)</CardTitle>
                    <CardDescription>
                        Assigned running machines vs idle available capacity and active maintenance/breakdowns
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                        {machines.map((m) => (
                            <Link
                                key={m.id}
                                href={`/machines/${m.id}`}
                                className="rounded-md border border-slate-200 p-3 hover:border-blue-300 hover:bg-slate-50/40 transition-colors"
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <p className="font-mono text-[11px] font-semibold text-blue-700">
                                            {m.machineCode}
                                        </p>
                                        <p className="text-xs font-semibold text-slate-900">{m.name}</p>
                                        <p className="text-[11px] text-slate-500">
                                            {m.subType} • {m.capacityLabel}
                                        </p>
                                    </div>
                                    <StatusBadge status={m.status} />
                                </div>
                                <div className="mt-2.5 flex items-center justify-between text-[11px] border-t border-slate-100 pt-2">
                                    <span className="text-slate-600 truncate">
                                        {m.currentBatchCode
                                            ? `Batch: ${m.currentBatchCode}`
                                            : m.availabilityLabel}
                                    </span>
                                    <span className="font-semibold text-slate-700 tabular-nums">
                                        {m.utilizationPct}% util
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Section Batch Tables */}
            <Card className="p-4">
                <Tabs defaultValue="running">
                    <TabsList>
                        <TabsTrigger value="running">
                            Running ({runningBatches.length})
                        </TabsTrigger>
                        <TabsTrigger value="pending">
                            Pending ({pendingBatches.length})
                        </TabsTrigger>
                        <TabsTrigger value="delayed">
                            Delayed ({delayedBatches.length})
                        </TabsTrigger>
                        <TabsTrigger value="completed">
                            Completed ({completedBatches.length})
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="running">
                        <DataTable
                            data={runningBatches}
                            columns={batchColumns}
                            searchPlaceholder="Search running batches..."
                            onRowClick={setSelectedBatch}
                            renderMobileCard={(b) => (
                                <Card className="p-3 space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <span className="font-mono text-xs font-semibold text-blue-700">
                                            {b.batchCode}
                                        </span>
                                        <StatusBadge status={b.status} />
                                    </div>
                                    <p className="text-xs font-semibold text-slate-900">{b.productName}</p>
                                    <p className="text-[11px] text-slate-500">
                                        {b.assignedMachineName ?? 'Pending Machine'} • {b.progressPct}%
                                    </p>
                                </Card>
                            )}
                        />
                    </TabsContent>

                    <TabsContent value="pending">
                        <DataTable
                            data={pendingBatches.slice(0, 120)}
                            columns={batchColumns}
                            searchPlaceholder="Search pending batches..."
                            onRowClick={setSelectedBatch}
                        />
                    </TabsContent>

                    <TabsContent value="delayed">
                        <DataTable
                            data={delayedBatches}
                            columns={batchColumns}
                            searchPlaceholder="Search delayed operations..."
                            onRowClick={setSelectedBatch}
                        />
                    </TabsContent>

                    <TabsContent value="completed">
                        <DataTable
                            data={completedBatches.slice(0, 120)}
                            columns={batchColumns}
                            searchPlaceholder="Search completed batches..."
                            onRowClick={setSelectedBatch}
                        />
                    </TabsContent>
                </Tabs>
            </Card>

            {/* Quick Section Batch Detail Modal */}
            <Dialog open={selectedBatch !== null} onOpenChange={(o) => !o && setSelectedBatch(null)}>
                <DialogContent className="max-w-lg">
                    {selectedBatch && (
                        <>
                            <DialogHeader>
                                <DialogTitle>
                                    {selectedBatch.batchCode} — {selectedBatch.productName}
                                </DialogTitle>
                                <DialogDescription>
                                    Section operational snapshot &amp; routing stage progress
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-3 text-xs">
                                <div className="flex flex-wrap gap-2">
                                    <StatusBadge status={selectedBatch.status} />
                                    <StatusBadge status={selectedBatch.priority} showDot={false} />
                                    <StatusBadge status={selectedBatch.materialReadiness} />
                                </div>
                                <div className="grid grid-cols-2 gap-2 rounded border border-slate-200 bg-slate-50 p-3">
                                    <div>
                                        <p className="text-[10px] uppercase text-slate-500">Batch Qty</p>
                                        <p className="font-semibold text-slate-900">
                                            {selectedBatch.quantityKg} kg ({formatNumber(selectedBatch.quantityUnits)}{' '}
                                            {selectedBatch.unitLabel})
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] uppercase text-slate-500">Deadline</p>
                                        <p className="font-semibold text-slate-900">
                                            {selectedBatch.deliveryDeadline}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] uppercase text-slate-500">Machine</p>
                                        <p className="font-semibold text-slate-900">
                                            {selectedBatch.assignedMachineName ?? 'Pending'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] uppercase text-slate-500">Assigned IBC</p>
                                        <p className="font-semibold text-slate-900">
                                            {selectedBatch.assignedIbcCode ?? 'N/A at this stage'}
                                        </p>
                                    </div>
                                </div>
                                {selectedBatch.delayReason && (
                                    <div className="rounded border border-red-200 bg-red-50 p-2.5 text-red-800">
                                        <strong>Delay Notice:</strong> {selectedBatch.delayReason}
                                    </div>
                                )}
                                <div className="flex justify-end gap-2 pt-2">
                                    <Button variant="outline" onClick={() => setSelectedBatch(null)}>
                                        Close
                                    </Button>
                                    <Button asChild>
                                        <Link href={`/batches/${selectedBatch.id}`}>
                                            Full Batch Record
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
