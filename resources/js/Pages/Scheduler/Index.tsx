import * as React from 'react';
import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
    Box,
    CheckCircle2,
    Clock,
    Flame,
    GitCompare,
    RefreshCw,
    ShieldAlert,
    Sparkles,
    XCircle,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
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
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/dialog';
import { Progress } from '@/Components/ui/progress';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import { Textarea } from '@/Components/ui/textarea';
import { erpService } from '@/services/erpService';
import type { ScheduleVersion } from '@/types';

const HOURS = Array.from({ length: 16 }, (_, i) => i + 6); // 06:00 .. 21:00

export default function SchedulerIndex() {
    const [versions, setVersions] = React.useState<ScheduleVersion[]>(() =>
        erpService.getScheduleVersions()
    );
    const [activeVersionId, setActiveVersionId] = React.useState<string>('VER-003');
    const blocks = React.useMemo(() => erpService.getScheduleBlocks(), []);
    const conflicts = React.useMemo(() => erpService.getScheduleConflicts(), []);
    const bottlenecks = React.useMemo(() => erpService.getBottleneckWarnings(), []);
    const machines = React.useMemo(() => erpService.getMachines(), []);
    const ibcs = React.useMemo(() => erpService.getIbcs(), []);
    const batches = React.useMemo(() => erpService.getBatches(), []);

    const [sectionFilter, setSectionFilter] = React.useState<string>('all');
    const [compareOpen, setCompareOpen] = React.useState(false);
    const [rejectOpen, setRejectOpen] = React.useState(false);
    const [rejectReason, setRejectReason] = React.useState('');
    const [bannerFeedback, setBannerFeedback] = React.useState<string | null>(null);

    const activeVersion =
        versions.find((v) => v.id === activeVersionId) ?? versions[0];

    const filteredMachines = React.useMemo(() => {
        const scheduledMachineIds = new Set(blocks.map((b) => b.machineId));
        return machines.filter((m) => {
            if (sectionFilter !== 'all' && m.sectionId !== sectionFilter) return false;
            return scheduledMachineIds.has(m.id) || m.status === 'Breakdown';
        });
    }, [machines, blocks, sectionFilter]);

    const urgentRecommendations = React.useMemo(
        () =>
            batches
                .filter((b) => b.priority === 'Urgent' && b.status !== 'Completed')
                .slice(0, 6),
        [batches]
    );

    const ibcTimelineRows = React.useMemo(
        () =>
            ibcs
                .filter((i) => i.status === 'In Use' || i.status === 'Cleaning')
                .slice(0, 10),
        [ibcs]
    );

    const handleGenerateSchedule = () => {
        const nextNum = versions.length + 1;
        const created: ScheduleVersion = {
            id: `VER-00${nextNum}`,
            versionCode: `SCHED-2026.12.18-v${nextNum}`,
            name: 'New Draft Candidate (Urgent + IBC Optimized)',
            createdAt: '2026-12-18 16:50',
            createdBy: 'Intelligent Scheduler Engine (UI Demo)',
            status: 'Pending Approval',
            onTimeDeliveryPct: 95.4,
            machineUtilizationPct: 87.1,
            urgentBatchesOnTime: 48,
            conflictCount: 1,
            notes: 'Generated new candidate schedule minimizing IBC wait time and balancing Compression presses.',
        };
        setVersions((prev) => [created, ...prev]);
        setActiveVersionId(created.id);
        setBannerFeedback(`Generated candidate schedule ${created.versionCode} — awaiting human review.`);
    };

    const handleRecalculate = () => {
        setVersions((prev) =>
            prev.map((v) =>
                v.id === activeVersionId
                    ? {
                          ...v,
                          onTimeDeliveryPct: Math.min(98.5, Number((v.onTimeDeliveryPct + 0.4).toFixed(1))),
                          conflictCount: Math.max(0, v.conflictCount - 1),
                      }
                    : v
            )
        );
        setBannerFeedback(`Recalculated future horizon for ${activeVersion.versionCode} (UI simulation).`);
    };

    const handleApprove = () => {
        setVersions((prev) =>
            prev.map((v) =>
                v.id === activeVersionId
                    ? { ...v, status: 'Approved' }
                    : v.status === 'Approved'
                      ? { ...v, status: 'Baseline' }
                      : v
            )
        );
        setBannerFeedback(`Human approval recorded: ${activeVersion.versionCode} is now the active plant schedule.`);
    };

    const handleReject = (e: React.FormEvent) => {
        e.preventDefault();
        setVersions((prev) =>
            prev.map((v) =>
                v.id === activeVersionId
                    ? {
                          ...v,
                          status: 'Rejected',
                          notes: rejectReason ? `Rejected: ${rejectReason}` : v.notes,
                      }
                    : v
            )
        );
        setBannerFeedback(`Schedule ${activeVersion.versionCode} rejected by planner.`);
        setRejectReason('');
        setRejectOpen(false);
    };

    return (
        <AppLayout
            title="Intelligent Scheduler"
            breadcrumbs={[{ label: 'Planning & Management' }, { label: 'Intelligent Scheduler' }]}
        >
            <div className="space-y-5">
                <PageHeader
                    title="Intelligent Production Scheduler & Gantt Control"
                    subtitle="Visualize machine-wise schedules, IBC allocation + 90-min cleaning windows, conflicts, and human approval workflow."
                    ruleBadge={<StatusBadge status={activeVersion.status} />}
                    actions={
                        <>
                            <Button variant="outline" size="sm" onClick={handleRecalculate}>
                                <RefreshCw className="h-3.5 w-3.5" />
                                Recalculate Future Schedule
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCompareOpen(true)}
                            >
                                <GitCompare className="h-3.5 w-3.5" />
                                Compare Versions
                            </Button>
                            <Button size="sm" onClick={handleGenerateSchedule}>
                                <Sparkles className="h-3.5 w-3.5" />
                                Generate Schedule
                            </Button>
                        </>
                    }
                />

                {/* Human Approval Workflow Bar */}
                <Card className="border-slate-300 bg-white p-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Human Approval Workflow:
                                </span>
                                <Select value={activeVersionId} onValueChange={setActiveVersionId}>
                                    <SelectTrigger className="h-8 w-[260px] text-xs font-mono">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {versions.map((v) => (
                                            <SelectItem key={v.id} value={v.id}>
                                                {v.versionCode} ({v.status})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <StatusBadge status={activeVersion.status} />
                            </div>
                            <p className="text-xs text-slate-600">{activeVersion.notes}</p>
                            {bannerFeedback && (
                                <p className="text-xs font-medium text-blue-700">{bannerFeedback}</p>
                            )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => setRejectOpen(true)}
                                disabled={activeVersion.status === 'Rejected'}
                            >
                                <XCircle className="h-3.5 w-3.5" />
                                Reject Schedule
                            </Button>
                            <Button
                                size="sm"
                                variant="success"
                                onClick={handleApprove}
                                disabled={activeVersion.status === 'Approved'}
                            >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Approve Schedule
                            </Button>
                        </div>
                    </div>
                </Card>

                {/* Resource Availability & Version KPIs */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <KpiCard
                        label="On-Time Delivery"
                        value={`${activeVersion.onTimeDeliveryPct}%`}
                        subtext={`${activeVersion.urgentBatchesOnTime} urgent lots on schedule`}
                        accent="green"
                    />
                    <KpiCard
                        label="Machine Utilization"
                        value={`${activeVersion.machineUtilizationPct}%`}
                        subtext={`${machines.filter((m) => m.status === 'Breakdown').length} breakdowns factored`}
                        accent="blue"
                    />
                    <KpiCard
                        label="Active Conflicts"
                        value={conflicts.length}
                        subtext="Machine, Material, IBC, Sugar QA"
                        icon={<ShieldAlert className="h-4 w-4" />}
                        accent="red"
                    />
                    <KpiCard
                        label="Resource Readiness"
                        value={`${ibcs.filter((i) => i.status === 'Available').length} IBCs / ${machines.filter((m) => m.status === 'Idle').length} Idle`}
                        subtext="14 IBCs in 90m post-comp clean"
                        icon={<Box className="h-4 w-4" />}
                        accent="amber"
                    />
                </div>

                {/* Main Scheduler Views */}
                <Tabs defaultValue="gantt">
                    <TabsList>
                        <TabsTrigger value="gantt">Machine-wise Gantt Chart</TabsTrigger>
                        <TabsTrigger value="batch-schedule">Batch-wise Schedule</TabsTrigger>
                        <TabsTrigger value="ibc-timeline">IBC Allocation Timeline</TabsTrigger>
                        <TabsTrigger value="conflicts">
                            Conflicts &amp; Bottlenecks ({conflicts.length + bottlenecks.length})
                        </TabsTrigger>
                        <TabsTrigger value="urgent">
                            Urgent Recommendations ({urgentRecommendations.length})
                        </TabsTrigger>
                    </TabsList>

                    {/* Tab 1: Machine-wise Gantt Chart */}
                    <TabsContent value="gantt">
                        <Card>
                            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div>
                                    <CardTitle>Machine-wise Production Schedule Timeline (Dec 18, 2026)</CardTitle>
                                    <CardDescription>
                                        Horizontally scrollable 16-hour shift window (06:00 – 22:00). Coating blocks exclude IBC.
                                    </CardDescription>
                                </div>
                                <Select value={sectionFilter} onValueChange={setSectionFilter}>
                                    <SelectTrigger className="h-8 w-[180px] text-xs">
                                        <SelectValue placeholder="All Sections" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Sections</SelectItem>
                                        <SelectItem value="dispensing">Dispensing</SelectItem>
                                        <SelectItem value="granulation">Granulation</SelectItem>
                                        <SelectItem value="blending">Blending</SelectItem>
                                        <SelectItem value="compression">Compression</SelectItem>
                                        <SelectItem value="coating">Coating</SelectItem>
                                        <SelectItem value="sugar-preparation">Sugar Preparation</SelectItem>
                                    </SelectContent>
                                </Select>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto border border-slate-200 rounded-md">
                                    <div className="min-w-[960px]">
                                        {/* Hour Header */}
                                        <div className="grid grid-cols-[220px_1fr] bg-slate-50 border-b border-slate-200">
                                            <div className="px-3 py-2 text-[11px] font-semibold uppercase text-slate-500 border-r border-slate-200">
                                                Machine / Section
                                            </div>
                                            <div className="grid grid-cols-16">
                                                {HOURS.map((hr) => (
                                                    <div
                                                        key={hr}
                                                        className="border-r border-slate-200/70 px-1 py-2 text-center text-[10px] font-mono text-slate-500"
                                                    >
                                                        {String(hr).padStart(2, '0')}:00
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Machine Rows */}
                                        <div className="divide-y divide-slate-100">
                                            {filteredMachines.map((m) => {
                                                const rowBlocks = blocks.filter(
                                                    (b) => b.machineId === m.id
                                                );
                                                return (
                                                    <div
                                                        key={m.id}
                                                        className="grid grid-cols-[220px_1fr] items-center hover:bg-slate-50/50"
                                                    >
                                                        <div className="px-3 py-2.5 border-r border-slate-200 min-w-0">
                                                            <div className="flex items-center justify-between gap-1">
                                                                <Link
                                                                    href={`/machines/${m.id}`}
                                                                    className="font-mono text-xs font-semibold text-blue-700 hover:underline"
                                                                >
                                                                    {m.machineCode}
                                                                </Link>
                                                                <StatusBadge status={m.status} showDot={false} />
                                                            </div>
                                                            <p className="text-[11px] text-slate-500 truncate">
                                                                {m.sectionLabel}
                                                            </p>
                                                        </div>

                                                        <div className="relative h-12 bg-white">
                                                            {/* Grid lines */}
                                                            <div className="absolute inset-0 grid grid-cols-16 pointer-events-none">
                                                                {HOURS.map((hr) => (
                                                                    <div
                                                                        key={hr}
                                                                        className="border-r border-slate-100 h-full"
                                                                    />
                                                                ))}
                                                            </div>

                                                            {m.status === 'Breakdown' ? (
                                                                <div className="absolute inset-y-2 left-1 right-1 rounded border border-red-300 bg-red-50 flex items-center px-3 text-[11px] font-medium text-red-700">
                                                                    BREAKDOWN — Equipment unavailable; batches re-routed in v3
                                                                </div>
                                                            ) : (
                                                                rowBlocks.map((blk) => {
                                                                    const leftPct = (blk.startHourOffset / 16) * 100;
                                                                    const widthPct = Math.min(
                                                                        100 - leftPct,
                                                                        (blk.durationHours / 16) * 100
                                                                    );
                                                                    const colorCls = blk.hasConflict
                                                                        ? 'bg-red-600 text-white border-red-700'
                                                                        : blk.status === 'Running'
                                                                          ? 'bg-blue-700 text-white border-blue-800'
                                                                          : blk.status === 'Urgent Recommendation'
                                                                            ? 'bg-amber-500 text-slate-950 border-amber-600'
                                                                            : 'bg-emerald-600 text-white border-emerald-700';

                                                                    return (
                                                                        <Link
                                                                            key={blk.id}
                                                                            href={`/batches/${blk.batchId}`}
                                                                            title={`${blk.batchCode} • ${blk.productName} • ${blk.stageName}${blk.conflictNote ? ` • CONFLICT: ${blk.conflictNote}` : ''}`}
                                                                            style={{
                                                                                left: `${leftPct}%`,
                                                                                width: `${widthPct}%`,
                                                                            }}
                                                                            className={`absolute top-1.5 bottom-1.5 rounded border px-2 flex flex-col justify-center overflow-hidden shadow-xs hover:opacity-95 ${colorCls}`}
                                                                        >
                                                                            <span className="text-[10px] font-mono font-bold truncate leading-tight">
                                                                                {blk.batchCode}
                                                                            </span>
                                                                            <span className="text-[10px] truncate leading-tight opacity-90">
                                                                                {blk.productName}
                                                                            </span>
                                                                        </Link>
                                                                    );
                                                                })
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                                {/* Gantt Legend */}
                                <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-slate-600">
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="h-3 w-3 rounded bg-blue-700" /> Running
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="h-3 w-3 rounded bg-emerald-600" /> Scheduled
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="h-3 w-3 rounded bg-amber-500" /> Urgent Recommendation
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="h-3 w-3 rounded bg-red-600" /> Conflict / Breakdown
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Tab 2: Batch-wise Schedule */}
                    <TabsContent value="batch-schedule">
                        <Card>
                            <CardHeader>
                                <CardTitle>Batch-wise Scheduled Operations</CardTitle>
                                <CardDescription>
                                    Stage timings, assigned machines, and IBC pairing per scheduled batch
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                                            <tr>
                                                <th className="py-2 pr-4">Batch</th>
                                                <th className="py-2 pr-4">Product</th>
                                                <th className="py-2 pr-4">Priority</th>
                                                <th className="py-2 pr-4">Stage</th>
                                                <th className="py-2 pr-4">Machine</th>
                                                <th className="py-2 pr-4">IBC</th>
                                                <th className="py-2 pr-4">Window</th>
                                                <th className="py-2">State</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {blocks.map((blk) => (
                                                <tr key={blk.id}>
                                                    <td className="py-2.5 pr-4 font-mono font-semibold text-blue-700">
                                                        <Link href={`/batches/${blk.batchId}`} className="hover:underline">
                                                            {blk.batchCode}
                                                        </Link>
                                                    </td>
                                                    <td className="py-2.5 pr-4 font-medium">{blk.productName}</td>
                                                    <td className="py-2.5 pr-4">
                                                        <StatusBadge status={blk.priority} showDot={false} />
                                                    </td>
                                                    <td className="py-2.5 pr-4">{blk.stageName}</td>
                                                    <td className="py-2.5 pr-4 font-mono">{blk.machineName}</td>
                                                    <td className="py-2.5 pr-4 font-mono">
                                                        {blk.ibcCode ?? (blk.sectionId === 'coating' ? 'Not Req.' : '—')}
                                                    </td>
                                                    <td className="py-2.5 pr-4 tabular-nums">
                                                        {String(6 + Math.floor(blk.startHourOffset)).padStart(2, '0')}:00 (+
                                                        {blk.durationHours}h)
                                                    </td>
                                                    <td className="py-2.5">
                                                        <StatusBadge
                                                            status={blk.hasConflict ? 'Conflict' : blk.status === 'Urgent Recommendation' ? 'Urgent' : blk.status}
                                                        />
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Tab 3: IBC Allocation Timeline */}
                    <TabsContent value="ibc-timeline">
                        <Card>
                            <CardHeader>
                                <CardTitle>IBC Allocation &amp; 90-Minute Post-Compression Cleaning Timeline</CardTitle>
                                <CardDescription>
                                    Continuous Granulation → Blending → Compression dock, followed by mandatory 90-minute CIP wash
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {ibcTimelineRows.map((ibc) => (
                                    <div
                                        key={ibc.id}
                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-md border border-slate-200 p-3 text-xs"
                                    >
                                        <div className="space-y-0.5">
                                            <div className="flex items-center gap-2">
                                                <Link
                                                    href={`/ibcs/${ibc.id}`}
                                                    className="font-mono font-semibold text-blue-700 hover:underline"
                                                >
                                                    {ibc.ibcCode}
                                                </Link>
                                                <StatusBadge status={ibc.status} />
                                                <span className="text-slate-500">{ibc.compatibilityGroup}</span>
                                            </div>
                                            <p className="text-slate-600">
                                                Location: {ibc.currentLocation} •{' '}
                                                {ibc.assignedBatchCode
                                                    ? `Locked to ${ibc.assignedBatchCode} (${ibc.assignedProductName})`
                                                    : 'Post-Compression 90-min CIP Wash'}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            {ibc.status === 'Cleaning' ? (
                                                <Badge variant="warning" className="tabular-nums">
                                                    <Clock className="h-3 w-3" />
                                                    {ibc.cleaningRemainingMinutes}m left / 90m
                                                </Badge>
                                            ) : (
                                                <span className="text-[11px] font-medium text-slate-600">
                                                    {ibc.nextAvailableTime}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Tab 4: Conflicts & Bottleneck Warnings */}
                    <TabsContent value="conflicts">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <AlertTriangle className="h-4 w-4 text-red-600" />
                                        Machine, Material &amp; IBC Conflicts
                                    </CardTitle>
                                    <CardDescription>Detected overlaps and material/QA holds</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {conflicts.map((c) => (
                                        <div
                                            key={c.id}
                                            className={`rounded-md border p-3 text-xs space-y-1.5 ${
                                                c.severity === 'critical'
                                                    ? 'border-red-200 bg-red-50/40'
                                                    : 'border-amber-200 bg-amber-50/40'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <Badge variant="outline">{c.type}</Badge>
                                                <StatusBadge
                                                    status={c.severity === 'critical' ? 'Urgent' : 'High'}
                                                    showDot={false}
                                                />
                                            </div>
                                            <p className="font-semibold text-slate-900">{c.title}</p>
                                            <p className="text-slate-600">{c.description}</p>
                                            <p className="text-blue-800 font-medium">
                                                Suggested Action: {c.suggestedAction}
                                            </p>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Section Bottleneck Warnings</CardTitle>
                                    <CardDescription>Capacity constraints &gt;85% across active shifts</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {bottlenecks.map((b) => (
                                        <div
                                            key={b.id}
                                            className="rounded-md border border-slate-200 p-3 text-xs space-y-2"
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="font-semibold text-slate-900">
                                                    {b.sectionLabel} ({b.queueCount} queued)
                                                </span>
                                                <span className="font-bold text-red-700 tabular-nums">
                                                    {b.utilizationPct}% Util
                                                </span>
                                            </div>
                                            <Progress
                                                value={b.utilizationPct}
                                                className="h-1.5"
                                                indicatorClassName="bg-red-600"
                                            />
                                            <p className="text-slate-600">{b.message}</p>
                                            <p className="text-emerald-800 font-medium">
                                                Mitigation: {b.recommendedMitigation}
                                            </p>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    {/* Tab 5: Urgent Batch Recommendations */}
                    <TabsContent value="urgent">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Flame className="h-4 w-4 text-red-600" />
                                    Urgent Batch Priority Recommendations
                                </CardTitle>
                                <CardDescription>
                                    Batches requiring immediate slot prioritization to meet delivery SLA
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-2.5">
                                {urgentRecommendations.map((b) => (
                                    <div
                                        key={b.id}
                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-md border border-slate-200 p-3 text-xs"
                                    >
                                        <div className="space-y-0.5">
                                            <div className="flex items-center gap-2">
                                                <Link
                                                    href={`/batches/${b.id}`}
                                                    className="font-mono font-semibold text-blue-700 hover:underline"
                                                >
                                                    {b.batchCode}
                                                </Link>
                                                <StatusBadge status={b.priority} showDot={false} />
                                                <StatusBadge status={b.materialReadiness} />
                                            </div>
                                            <p className="font-medium text-slate-900">
                                                {b.productName} • Stage: {b.currentStage}
                                            </p>
                                            <p className="text-slate-500">
                                                Deadline: {b.deliveryDeadline}
                                            </p>
                                        </div>
                                        <Button size="sm" variant="outline" asChild>
                                            <Link href={`/batches/${b.id}`}>Inspect Batch</Link>
                                        </Button>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>

                {/* Compare Schedule Versions Dialog */}
                <Dialog open={compareOpen} onOpenChange={setCompareOpen}>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>Compare Schedule Versions</DialogTitle>
                            <DialogDescription>
                                Side-by-side KPI comparison before human schedule approval
                            </DialogDescription>
                        </DialogHeader>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                                    <tr>
                                        <th className="py-2 pr-3">Version</th>
                                        <th className="py-2 pr-3">Status</th>
                                        <th className="py-2 pr-3">OTD %</th>
                                        <th className="py-2 pr-3">Machine Util</th>
                                        <th className="py-2 pr-3">Urgent On-Time</th>
                                        <th className="py-2">Conflicts</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {versions.map((v) => (
                                        <tr key={v.id}>
                                            <td className="py-2.5 pr-3">
                                                <p className="font-mono font-semibold text-blue-700">
                                                    {v.versionCode}
                                                </p>
                                                <p className="text-[10px] text-slate-500">{v.name}</p>
                                            </td>
                                            <td className="py-2.5 pr-3">
                                                <StatusBadge status={v.status} />
                                            </td>
                                            <td className="py-2.5 pr-3 font-semibold tabular-nums">
                                                {v.onTimeDeliveryPct}%
                                            </td>
                                            <td className="py-2.5 pr-3 tabular-nums">
                                                {v.machineUtilizationPct}%
                                            </td>
                                            <td className="py-2.5 pr-3 tabular-nums">
                                                {v.urgentBatchesOnTime}
                                            </td>
                                            <td className="py-2.5 tabular-nums font-semibold text-red-700">
                                                {v.conflictCount}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <DialogFooter>
                            <Button onClick={() => setCompareOpen(false)}>Close</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Reject Schedule Dialog */}
                <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Reject Schedule — {activeVersion.versionCode}</DialogTitle>
                            <DialogDescription>
                                Provide operational feedback before sending back for schedule regeneration.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleReject} className="space-y-3">
                            <Textarea
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                                placeholder="e.g. Hold Cefixime PFS batch until QC confirms lot release..."
                                required
                            />
                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setRejectOpen(false)}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit" variant="destructive">
                                    Confirm Rejection
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
