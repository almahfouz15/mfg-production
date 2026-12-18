import * as React from 'react';
import { Link } from '@inertiajs/react';
import { CalendarDays, ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { PageHeader } from '@/Components/shared/PageHeader';
import { StatusBadge } from '@/Components/shared/StatusBadge';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Progress } from '@/Components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import { erpService } from '@/services/erpService';

const WEEK_DAYS = [
    { date: '2026-12-14', label: 'Mon Dec 14', batches: 42 },
    { date: '2026-12-15', label: 'Tue Dec 15', batches: 46 },
    { date: '2026-12-16', label: 'Wed Dec 16', batches: 43 },
    { date: '2026-12-17', label: 'Thu Dec 17', batches: 45 },
    { date: '2026-12-18', label: 'Fri Dec 18 (Today)', batches: 48 },
    { date: '2026-12-19', label: 'Sat Dec 19', batches: 44 },
    { date: '2026-12-20', label: 'Sun Dec 20', batches: 32 },
];

const MONTH_DAYS = Array.from({ length: 31 }, (_, i) => {
    const day = i + 1;
    return {
        day,
        batches: day === 18 ? 48 : 34 + ((day * 7) % 16),
        urgent: 2 + (day % 5),
        delayed: day <= 18 ? (day % 4 === 0 ? 3 : 1) : 0,
    };
});

export default function CalendarIndex() {
    const blocks = React.useMemo(() => erpService.getScheduleBlocks(), []);
    const batches = React.useMemo(() => erpService.getBatches().slice(0, 16), []);
    const summary = React.useMemo(() => erpService.getDashboardSummary(), []);

    const [viewMode, setViewMode] = React.useState<'daily' | 'weekly' | 'monthly'>('weekly');

    return (
        <AppLayout
            title="Schedule Calendar"
            breadcrumbs={[{ label: 'Planning & Management' }, { label: 'Schedule Calendar' }]}
        >
            <div className="space-y-5">
                <PageHeader
                    title="Production Schedule Calendar & Timelines"
                    subtitle="Switch between Daily, Weekly, and Monthly horizons with Machine-wise, Batch-wise, and Section-wise workload views."
                    actions={
                        <div className="flex items-center gap-1 rounded-md border border-slate-200 bg-white p-1">
                            {(['daily', 'weekly', 'monthly'] as const).map((mode) => (
                                <Button
                                    key={mode}
                                    size="sm"
                                    variant={viewMode === mode ? 'default' : 'ghost'}
                                    className="h-7 px-3 text-xs capitalize"
                                    onClick={() => setViewMode(mode)}
                                >
                                    {mode}
                                </Button>
                            ))}
                        </div>
                    }
                />

                {/* Calendar Horizon Display */}
                {viewMode === 'daily' && (
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Daily Shift Schedule — Dec 18, 2026</CardTitle>
                                <CardDescription>48 scheduled batches across Shifts A, B, and C</CardDescription>
                            </div>
                            <div className="flex items-center gap-1">
                                <Button variant="outline" size="icon" className="h-7 w-7">
                                    <ChevronLeft className="h-4 w-4" />
                                </Button>
                                <Button variant="outline" size="icon" className="h-7 w-7">
                                    <ChevronRight className="h-4 w-4" />
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {['Shift A (06:00–14:00)', 'Shift B (14:00–22:00)', 'Shift C (22:00–06:00)'].map(
                                (shift, sIdx) => (
                                    <div key={shift} className="rounded-md border border-slate-200 p-3 space-y-2">
                                        <p className="text-xs font-semibold text-slate-900 border-b border-slate-100 pb-2">
                                            {shift}
                                        </p>
                                        {blocks
                                            .filter((_, idx) => idx % 3 === sIdx)
                                            .map((blk) => (
                                                <Link
                                                    key={blk.id}
                                                    href={`/batches/${blk.batchId}`}
                                                    className="block rounded border border-slate-200 bg-slate-50/70 p-2 hover:border-blue-300 text-xs"
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-mono font-semibold text-blue-700">
                                                            {blk.batchCode}
                                                        </span>
                                                        <StatusBadge status={blk.priority} showDot={false} />
                                                    </div>
                                                    <p className="font-medium text-slate-800 mt-0.5">
                                                        {blk.productName}
                                                    </p>
                                                    <p className="text-[11px] text-slate-500">
                                                        {blk.stageName} • {blk.machineName}
                                                    </p>
                                                </Link>
                                            ))}
                                    </div>
                                )
                            )}
                        </CardContent>
                    </Card>
                )}

                {viewMode === 'weekly' && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <CalendarDays className="h-4 w-4 text-blue-700" />
                                Weekly Production Calendar (Dec 14 – Dec 20, 2026)
                            </CardTitle>
                            <CardDescription>300 batches scheduled across the 7-day rolling window</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5">
                                {WEEK_DAYS.map((day, dIdx) => (
                                    <div
                                        key={day.date}
                                        className={`rounded-md border p-2.5 space-y-2 ${
                                            day.date === '2026-12-18'
                                                ? 'border-blue-500 bg-blue-50/30'
                                                : 'border-slate-200 bg-white'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                                            <span className="text-[11px] font-semibold text-slate-900">
                                                {day.label}
                                            </span>
                                            <Badge variant="secondary" className="text-[10px]">
                                                {day.batches}
                                            </Badge>
                                        </div>
                                        <div className="space-y-1.5">
                                            {blocks
                                                .filter((_, idx) => idx % 7 === dIdx)
                                                .map((blk) => (
                                                    <Link
                                                        key={blk.id}
                                                        href={`/batches/${blk.batchId}`}
                                                        className="block rounded border border-slate-200 bg-slate-50 p-1.5 text-[11px] hover:border-blue-300"
                                                    >
                                                        <p className="font-mono font-semibold text-blue-700">
                                                            {blk.batchCode}
                                                        </p>
                                                        <p className="text-slate-800 truncate">{blk.productName}</p>
                                                        <p className="text-[10px] text-slate-500">{blk.stageName}</p>
                                                    </Link>
                                                ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {viewMode === 'monthly' && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Monthly Production Calendar — December 2026 (1,240 Batches)</CardTitle>
                            <CardDescription>Daily batch load, urgent deliveries, and delayed alerts</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
                                {MONTH_DAYS.map((d) => (
                                    <div
                                        key={d.day}
                                        className={`rounded-md border p-2.5 text-xs ${
                                            d.day === 18
                                                ? 'border-blue-600 bg-blue-50/40 ring-1 ring-blue-600'
                                                : 'border-slate-200 bg-white'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="font-semibold text-slate-900">Dec {d.day}</span>
                                            <span className="font-mono text-[11px] font-bold text-blue-700">
                                                {d.batches}
                                            </span>
                                        </div>
                                        <div className="mt-2 flex flex-wrap gap-1 text-[10px]">
                                            <Badge variant="warning" className="px-1.5 py-0">
                                                {d.urgent} Urgent
                                            </Badge>
                                            {d.delayed > 0 && (
                                                <Badge variant="destructive" className="px-1.5 py-0">
                                                    {d.delayed} Delay
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Machine-wise, Batch-wise & Section-wise Timeline Tabs */}
                <Tabs defaultValue="section-workload">
                    <TabsList>
                        <TabsTrigger value="section-workload">Section-wise Workload</TabsTrigger>
                        <TabsTrigger value="machine-timeline">Machine-wise Timeline</TabsTrigger>
                        <TabsTrigger value="batch-timeline">Batch-wise Timeline</TabsTrigger>
                    </TabsList>

                    <TabsContent value="section-workload">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Layers className="h-4 w-4 text-blue-700" />
                                    Section-wise Workload &amp; Capacity Allocation
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                {summary.sectionWorkload.map((sw) => (
                                    <div key={sw.section} className="rounded-md border border-slate-200 p-3.5 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-semibold text-slate-900">
                                                {sw.section}
                                            </span>
                                            <span className="text-xs font-bold tabular-nums text-slate-700">
                                                {sw.capacityPct}% Load
                                            </span>
                                        </div>
                                        <Progress value={sw.capacityPct} className="h-2" />
                                        <div className="flex justify-between text-xs text-slate-500 tabular-nums">
                                            <span>Running: {sw.running}</span>
                                            <span>Pending: {sw.pending}</span>
                                            <span>MTD Done: {sw.completed}</span>
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="machine-timeline">
                        <Card>
                            <CardHeader>
                                <CardTitle>Machine-wise Scheduled Blocks</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2.5">
                                {blocks.map((blk) => (
                                    <div
                                        key={blk.id}
                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-md border border-slate-200 p-3 text-xs"
                                    >
                                        <div>
                                            <span className="font-mono font-semibold text-slate-900">
                                                {blk.machineName}
                                            </span>{' '}
                                            — <span className="text-blue-700 font-mono">{blk.batchCode}</span> ({blk.productName})
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Badge variant="outline">{blk.stageName}</Badge>
                                            <span className="tabular-nums text-slate-500">
                                                {blk.durationHours}h duration
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="batch-timeline">
                        <Card>
                            <CardHeader>
                                <CardTitle>Batch-wise Delivery Timeline</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2.5">
                                {batches.map((b) => (
                                    <Link
                                        key={b.id}
                                        href={`/batches/${b.id}`}
                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-md border border-slate-200 p-3 text-xs hover:border-blue-300"
                                    >
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono font-semibold text-blue-700">
                                                {b.batchCode}
                                            </span>
                                            <span className="font-medium text-slate-900">{b.productName}</span>
                                            <StatusBadge status={b.status} />
                                        </div>
                                        <span className="text-slate-500 tabular-nums">
                                            {b.plannedStart} → Due {b.deliveryDeadline}
                                        </span>
                                    </Link>
                                ))}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </AppLayout>
    );
}
