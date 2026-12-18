import * as React from 'react';
import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    Box,
    CheckCircle2,
    Clock,
    Cpu,
    Flame,
    Layers,
    Package,
    PlayCircle,
    Sliders,
    TrendingUp,
} from 'lucide-react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import AppLayout from '@/Layouts/AppLayout';
import { KpiCard } from '@/Components/shared/KpiCard';
import { PageHeader } from '@/Components/shared/PageHeader';
import { StatusBadge } from '@/Components/shared/StatusBadge';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Progress } from '@/Components/ui/progress';
import { erpService } from '@/services/erpService';
import { formatNumber, formatPercent } from '@/lib/utils';

const SECTION_CARDS = [
    { id: 'dispensing', name: 'Dispensing', href: '/sections/dispensing', rule: 'Materials & QA Verified' },
    { id: 'granulation', name: 'Granulation', href: '/sections/granulation', rule: 'Wet & Dry • IBC Starts' },
    { id: 'blending', name: 'Blending', href: '/sections/blending', rule: 'Multi-step • IBC Locked' },
    { id: 'compression', name: 'Compression', href: '/sections/compression', rule: 'IBC → 90m Clean After' },
    { id: 'coating', name: 'Coating', href: '/sections/coating', rule: 'Optional • No IBC Req.' },
    { id: 'sugar-preparation', name: 'Sugar Preparation', href: '/sections/sugar-preparation', rule: 'PFS Mill + Dry + QA' },
];

export default function Dashboard() {
    const summary = React.useMemo(() => erpService.getDashboardSummary(), []);
    const machines = React.useMemo(() => erpService.getMachines(), []);
    const [alertFilter, setAlertFilter] = React.useState<'all' | 'critical' | 'warning'>('all');
    const [acknowledgedIds, setAcknowledgedIds] = React.useState<string[]>([]);

    const { productionOverview, achievement, todayProduction, machineOverview, ibcOverview, dailyTrend, sectionWorkload, alerts } = summary;

    const batchStatusChartData = [
        { name: 'Completed', value: productionOverview.completedBatches, color: '#10b981' },
        { name: 'In Progress', value: productionOverview.inProgressBatches, color: '#2563eb' },
        { name: 'Pending', value: productionOverview.pendingBatches, color: '#94a3b8' },
        { name: 'Delayed', value: productionOverview.delayedBatches, color: '#dc2626' },
    ];

    const machineUtilizationBySection = React.useMemo(() => {
        const grouped: Record<string, { section: string; avgUtil: number; count: number }> = {};
        machines.forEach((m) => {
            if (!grouped[m.sectionLabel]) {
                grouped[m.sectionLabel] = { section: m.sectionLabel, avgUtil: 0, count: 0 };
            }
            grouped[m.sectionLabel].avgUtil += m.utilizationPct;
            grouped[m.sectionLabel].count += 1;
        });
        return Object.values(grouped).map((g) => ({
            section: g.section.replace(' Preparation', ' Prep'),
            utilization: Math.round(g.avgUtil / g.count),
        }));
    }, [machines]);

    const visibleAlerts = alerts.filter((a) =>
        alertFilter === 'all' ? true : a.severity === alertFilter
    );

    const toggleAcknowledge = (id: string) => {
        setAcknowledgedIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    return (
        <AppLayout
            title="Production Control Dashboard"
            breadcrumbs={[{ label: 'Dashboard' }]}
        >
            <div className="space-y-5">
                <PageHeader
                    title="Plant Operations & Production Control"
                    subtitle="Monthly planning horizon: 1,240 scheduled batches across 6 OSD & PFS production sections."
                    ruleBadge={
                        <Badge variant="outline" className="text-[11px] font-medium">
                            December 2026 • Shift B Active
                        </Badge>
                    }
                    actions={
                        <>
                            <Button variant="outline" size="sm" asChild>
                                <Link href="/batches">
                                    <Package className="h-3.5 w-3.5" />
                                    Batch Queue
                                </Link>
                            </Button>
                            <Button size="sm" asChild>
                                <Link href="/scheduler">
                                    <Sliders className="h-3.5 w-3.5" />
                                    Intelligent Scheduler
                                </Link>
                            </Button>
                        </>
                    }
                />

                {/* 1. Production Overview (6 KPI Cards) */}
                <section aria-label="Production Overview">
                    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
                        <KpiCard
                            label="Total Batches"
                            value={formatNumber(productionOverview.totalBatches)}
                            subtext="Monthly target: 1,300"
                            icon={<Package className="h-4 w-4" />}
                            accent="slate"
                            href="/batches"
                        />
                        <KpiCard
                            label="Completed"
                            value={formatNumber(productionOverview.completedBatches)}
                            subtext={`${formatPercent(achievement.batchCompletionPct)} of plan`}
                            icon={<CheckCircle2 className="h-4 w-4" />}
                            accent="green"
                            href="/batches"
                        />
                        <KpiCard
                            label="In Progress"
                            value={formatNumber(productionOverview.inProgressBatches)}
                            subtext="Across 6 active sections"
                            icon={<PlayCircle className="h-4 w-4" />}
                            accent="blue"
                            href="/batches"
                        />
                        <KpiCard
                            label="Pending"
                            value={formatNumber(productionOverview.pendingBatches)}
                            subtext="Queued for release"
                            icon={<Clock className="h-4 w-4" />}
                            accent="indigo"
                            href="/batches"
                        />
                        <KpiCard
                            label="Delayed"
                            value={formatNumber(productionOverview.delayedBatches)}
                            subtext="Requires re-routing"
                            icon={<AlertTriangle className="h-4 w-4" />}
                            accent="red"
                            href="/batches"
                        />
                        <KpiCard
                            label="Urgent Batches"
                            value={formatNumber(productionOverview.urgentBatches)}
                            subtext="Priority expedited"
                            icon={<Flame className="h-4 w-4" />}
                            accent="amber"
                            href="/scheduler"
                        />
                    </div>
                </section>

                {/* 2. Production Achievement (2 separate bars) + Today's Production */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <Card className="lg:col-span-2">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0">
                            <div>
                                <CardTitle>Monthly Production Achievement</CardTitle>
                                <CardDescription>
                                    Tracked separately by batch count completion and cumulative mass output (kg)
                                </CardDescription>
                            </div>
                            <TrendingUp className="h-4 w-4 text-blue-700" />
                        </CardHeader>
                        <CardContent className="space-y-5">
                            <div className="space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                    <span className="font-medium text-slate-700">
                                        1. Completed Batches / Total Batches
                                    </span>
                                    <span className="font-semibold text-slate-900 tabular-nums">
                                        {formatNumber(achievement.completedBatches)} /{' '}
                                        {formatNumber(achievement.totalBatches)} batches (
                                        {formatPercent(achievement.batchCompletionPct)})
                                    </span>
                                </div>
                                <Progress
                                    value={achievement.batchCompletionPct}
                                    className="h-2.5"
                                    indicatorClassName="bg-emerald-600"
                                />
                            </div>

                            <div className="space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                    <span className="font-medium text-slate-700">
                                        2. Actual Production Quantity / Target Production Quantity
                                    </span>
                                    <span className="font-semibold text-slate-900 tabular-nums">
                                        {formatNumber(achievement.actualQtyKg)} kg /{' '}
                                        {formatNumber(achievement.targetQtyKg)} kg (
                                        {formatPercent(achievement.qtyCompletionPct)})
                                    </span>
                                </div>
                                <Progress
                                    value={achievement.qtyCompletionPct}
                                    className="h-2.5"
                                    indicatorClassName="bg-blue-700"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Today's Production */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Today&apos;s Production</CardTitle>
                            <CardDescription>Dec 18, 2026 • Across Shifts A, B &amp; C</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3.5">
                            <div className="flex items-baseline justify-between">
                                <span className="text-2xl font-bold text-slate-900 tabular-nums">
                                    {formatPercent(todayProduction.completionPct)}
                                </span>
                                <span className="text-xs font-medium text-blue-700 tabular-nums">
                                    {todayProduction.actualBatches} / {todayProduction.dailyTargetBatches} batches
                                </span>
                            </div>
                            <Progress value={todayProduction.completionPct} className="h-2" />
                            <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                                <div className="rounded border border-slate-100 bg-slate-50 p-2">
                                    <p className="text-[10px] uppercase text-slate-500">Daily Target</p>
                                    <p className="font-semibold text-slate-900 tabular-nums mt-0.5">
                                        {formatNumber(todayProduction.dailyTargetKg)} kg
                                    </p>
                                </div>
                                <div className="rounded border border-emerald-100 bg-emerald-50/50 p-2">
                                    <p className="text-[10px] uppercase text-emerald-700">Achieved</p>
                                    <p className="font-semibold text-emerald-800 tabular-nums mt-0.5">
                                        {formatNumber(todayProduction.actualAchievementKg)} kg
                                    </p>
                                </div>
                                <div className="rounded border border-amber-100 bg-amber-50/50 p-2">
                                    <p className="text-[10px] uppercase text-amber-700">Remaining</p>
                                    <p className="font-semibold text-amber-800 tabular-nums mt-0.5">
                                        {formatNumber(todayProduction.remainingKg)} kg
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* 3. Production Section Overview + Machine & IBC Overviews */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                    {/* Production Section Overview */}
                    <Card className="xl:col-span-7">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0">
                            <div>
                                <CardTitle>Production Section Overview</CardTitle>
                                <CardDescription>Live section workload, machine readiness, and stage status</CardDescription>
                            </div>
                            <Layers className="h-4 w-4 text-slate-400" />
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                {SECTION_CARDS.map((sec, idx) => {
                                    const wl = sectionWorkload[idx];
                                    return (
                                        <Link
                                            key={sec.id}
                                            href={sec.href}
                                            className="group rounded-md border border-slate-200 bg-slate-50/50 p-3 hover:border-blue-300 hover:bg-white transition-colors"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-xs font-semibold text-slate-900 group-hover:text-blue-700">
                                                    {sec.name}
                                                </span>
                                                <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-blue-700" />
                                            </div>
                                            <p className="mt-0.5 text-[10px] text-slate-500">{sec.rule}</p>
                                            <div className="mt-2.5 flex items-center justify-between text-xs tabular-nums">
                                                <span className="text-blue-700 font-medium">
                                                    {wl?.running ?? 0} Running
                                                </span>
                                                <span className="text-slate-500">
                                                    {wl?.pending ?? 0} Pending
                                                </span>
                                            </div>
                                            <div className="mt-1.5 flex items-center gap-2">
                                                <Progress
                                                    value={wl?.capacityPct ?? 75}
                                                    className="h-1.5"
                                                    indicatorClassName={
                                                        (wl?.capacityPct ?? 0) >= 90
                                                            ? 'bg-red-600'
                                                            : (wl?.capacityPct ?? 0) >= 85
                                                              ? 'bg-amber-500'
                                                              : 'bg-blue-700'
                                                    }
                                                />
                                                <span className="text-[11px] font-semibold text-slate-700 tabular-nums">
                                                    {wl?.capacityPct ?? 0}%
                                                </span>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Machine Overview + IBC Overview */}
                    <div className="xl:col-span-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-4">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2.5">
                                <div>
                                    <CardTitle>Machine Overview ({machineOverview.total} Assets)</CardTitle>
                                    <CardDescription>Real-time equipment state across all sections</CardDescription>
                                </div>
                                <Link
                                    href="/machines"
                                    className="text-xs font-medium text-blue-700 hover:underline flex items-center gap-1"
                                >
                                    <Cpu className="h-3.5 w-3.5" />
                                    Manage
                                </Link>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-4 gap-2 text-center">
                                    <div className="rounded border border-blue-100 bg-blue-50/60 p-2">
                                        <p className="text-lg font-bold text-blue-800 tabular-nums">
                                            {machineOverview.running}
                                        </p>
                                        <p className="text-[10px] font-medium text-blue-700">Running</p>
                                    </div>
                                    <div className="rounded border border-slate-200 bg-slate-50 p-2">
                                        <p className="text-lg font-bold text-slate-800 tabular-nums">
                                            {machineOverview.idle}
                                        </p>
                                        <p className="text-[10px] font-medium text-slate-600">Idle</p>
                                    </div>
                                    <div className="rounded border border-amber-200 bg-amber-50/70 p-2">
                                        <p className="text-lg font-bold text-amber-800 tabular-nums">
                                            {machineOverview.maintenance}
                                        </p>
                                        <p className="text-[10px] font-medium text-amber-700">Maint.</p>
                                    </div>
                                    <div className="rounded border border-red-200 bg-red-50/70 p-2">
                                        <p className="text-lg font-bold text-red-700 tabular-nums">
                                            {machineOverview.breakdown}
                                        </p>
                                        <p className="text-[10px] font-medium text-red-700">Breakdown</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2.5">
                                <div>
                                    <CardTitle>IBC Overview ({ibcOverview.total} Containers)</CardTitle>
                                    <CardDescription>50L–1500L bins • 90-min CIP clean post-compression</CardDescription>
                                </div>
                                <Link
                                    href="/ibcs"
                                    className="text-xs font-medium text-blue-700 hover:underline flex items-center gap-1"
                                >
                                    <Box className="h-3.5 w-3.5" />
                                    Fleet
                                </Link>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-4 gap-2 text-center">
                                    <div className="rounded border border-emerald-200 bg-emerald-50/60 p-2">
                                        <p className="text-lg font-bold text-emerald-800 tabular-nums">
                                            {ibcOverview.available}
                                        </p>
                                        <p className="text-[10px] font-medium text-emerald-700">Available</p>
                                    </div>
                                    <div className="rounded border border-blue-100 bg-blue-50/60 p-2">
                                        <p className="text-lg font-bold text-blue-800 tabular-nums">
                                            {ibcOverview.inUse}
                                        </p>
                                        <p className="text-[10px] font-medium text-blue-700">In Use</p>
                                    </div>
                                    <div className="rounded border border-amber-200 bg-amber-50/70 p-2">
                                        <p className="text-lg font-bold text-amber-800 tabular-nums">
                                            {ibcOverview.cleaning}
                                        </p>
                                        <p className="text-[10px] font-medium text-amber-700">Cleaning</p>
                                    </div>
                                    <div className="rounded border border-indigo-200 bg-indigo-50/70 p-2">
                                        <p className="text-lg font-bold text-indigo-800 tabular-nums">
                                            {ibcOverview.underInspection}
                                        </p>
                                        <p className="text-[10px] font-medium text-indigo-700">Inspection</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* 4. Operational Alerts Panel */}
                <Card>
                    <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-2">
                                <AlertTriangle className="h-4 w-4 text-red-600" />
                                Critical Operational Alerts
                            </CardTitle>
                            <CardDescription>
                                Material shortages, urgent holds, machine breakdowns, IBC pool alerts, and Sugar QA pending
                            </CardDescription>
                        </div>
                        <div className="flex items-center gap-1.5">
                            {(['all', 'critical', 'warning'] as const).map((tab) => (
                                <Button
                                    key={tab}
                                    variant={alertFilter === tab ? 'default' : 'outline'}
                                    size="sm"
                                    className="h-7 px-2.5 text-xs capitalize"
                                    onClick={() => setAlertFilter(tab)}
                                >
                                    {tab}
                                </Button>
                            ))}
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {visibleAlerts.map((alert) => {
                                const ack = acknowledgedIds.includes(alert.id);
                                return (
                                    <div
                                        key={alert.id}
                                        className={`flex flex-col justify-between gap-2 rounded-md border p-3 ${
                                            ack
                                                ? 'border-slate-200 bg-slate-50 opacity-70'
                                                : alert.severity === 'critical'
                                                  ? 'border-red-200 bg-red-50/40'
                                                  : 'border-amber-200 bg-amber-50/40'
                                        }`}
                                    >
                                        <div className="space-y-1">
                                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                                                <StatusBadge
                                                    status={alert.severity === 'critical' ? 'Urgent' : 'High'}
                                                    showDot={false}
                                                />
                                                <span className="text-[11px] font-medium text-slate-600">
                                                    {alert.category} • {alert.timestamp}
                                                </span>
                                            </div>
                                            <p className="text-xs font-semibold text-slate-900">
                                                {alert.title}
                                            </p>
                                            <p className="text-xs text-slate-600">{alert.description}</p>
                                        </div>
                                        <div className="flex items-center justify-between pt-1 border-t border-slate-200/70">
                                            <button
                                                type="button"
                                                onClick={() => toggleAcknowledge(alert.id)}
                                                className="text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                                            >
                                                {ack ? 'Acknowledged ✓' : 'Acknowledge'}
                                            </button>
                                            <Link
                                                href={alert.referenceUrl}
                                                className="text-[11px] font-semibold text-blue-700 hover:underline inline-flex items-center gap-1"
                                            >
                                                Inspect {alert.referenceId}
                                                <ArrowRight className="h-3 w-3" />
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>

                {/* 5. Dashboard Charts (4 charts) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Chart 1: Daily Production Trend */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Daily Production Trend (Batches)</CardTitle>
                            <CardDescription>10-day target vs actual completed batches</CardDescription>
                        </CardHeader>
                        <CardContent className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={dailyTrend} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 6 }} />
                                    <Legend wrapperStyle={{ fontSize: 11 }} />
                                    <Area
                                        type="monotone"
                                        dataKey="targetBatches"
                                        name="Target Batches"
                                        stroke="#94a3b8"
                                        fill="#e2e8f0"
                                        fillOpacity={0.35}
                                        strokeDasharray="4 4"
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="actualBatches"
                                        name="Actual Batches"
                                        stroke="#1d4ed8"
                                        fill="#3b82f6"
                                        fillOpacity={0.18}
                                        strokeWidth={2}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    {/* Chart 2: Section-wise Workload */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Section-wise Workload</CardTitle>
                            <CardDescription>Active running vs pending batches per manufacturing section</CardDescription>
                        </CardHeader>
                        <CardContent className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={sectionWorkload} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                    <XAxis dataKey="section" tick={{ fontSize: 11, fill: '#64748b' }} />
                                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 6 }} />
                                    <Legend wrapperStyle={{ fontSize: 11 }} />
                                    <Bar dataKey="running" name="Running" fill="#2563eb" radius={[3, 3, 0, 0]} />
                                    <Bar dataKey="pending" name="Pending Queue" fill="#f59e0b" radius={[3, 3, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    {/* Chart 3: Batch Status Distribution */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Batch Status Distribution</CardTitle>
                            <CardDescription>Breakdown of 1,240 monthly production batches</CardDescription>
                        </CardHeader>
                        <CardContent className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={batchStatusChartData}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={52}
                                        outerRadius={82}
                                        paddingAngle={2}
                                    >
                                        {batchStatusChartData.map((entry) => (
                                            <Cell key={entry.name} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 6 }} />
                                    <Legend wrapperStyle={{ fontSize: 11 }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    {/* Chart 4: Machine Utilization */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Machine Utilization by Section (%)</CardTitle>
                            <CardDescription>Average equipment utilization across active shifts</CardDescription>
                        </CardHeader>
                        <CardContent className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={machineUtilizationBySection}
                                    layout="vertical"
                                    margin={{ top: 4, right: 16, left: 16, bottom: 0 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                    <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                                    <YAxis dataKey="section" type="category" width={88} tick={{ fontSize: 11, fill: '#64748b' }} />
                                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 6 }} />
                                    <Bar dataKey="utilization" name="Utilization %" fill="#0f766e" radius={[0, 3, 3, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
