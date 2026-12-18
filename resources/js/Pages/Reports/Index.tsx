import * as React from 'react';
import { Download, FileSpreadsheet, Printer } from 'lucide-react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import AppLayout from '@/Layouts/AppLayout';
import { KpiCard } from '@/Components/shared/KpiCard';
import { PageHeader } from '@/Components/shared/PageHeader';
import { StatusBadge } from '@/Components/shared/StatusBadge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import { erpService } from '@/services/erpService';
import { formatNumber } from '@/lib/utils';

export default function ReportsIndex() {
    const summary = React.useMemo(() => erpService.getDashboardSummary(), []);
    const machines = React.useMemo(() => erpService.getMachines(), []);
    const ibcs = React.useMemo(() => erpService.getIbcs(), []);
    const batches = React.useMemo(() => erpService.getBatches(), []);
    const consumptions = React.useMemo(() => erpService.getBatchMaterialConsumptions(), []);

    const [dateRange, setDateRange] = React.useState('2026-12-01_2026-12-18');
    const [fromDate, setFromDate] = React.useState('2026-12-01');
    const [toDate, setToDate] = React.useState('2026-12-18');
    const [exportNotice, setExportNotice] = React.useState<string | null>(null);

    const delayedBatches = React.useMemo(
        () => batches.filter((b) => b.status === 'Delayed').slice(0, 20),
        [batches]
    );

    const ibcUtilizationBySize = React.useMemo(() => {
        const sizes = ['50L', '100L', '150L', '300L', '500L', '1000L', '1500L'] as const;
        return sizes.map((sz) => {
            const list = ibcs.filter((i) => i.size === sz);
            const active = list.filter((i) => i.status === 'In Use' || i.status === 'Reserved').length;
            const cleaning = list.filter((i) => i.status === 'Cleaning').length;
            return {
                size: sz,
                total: list.length,
                active,
                cleaning,
                available: list.filter((i) => i.status === 'Available').length,
            };
        });
    }, [ibcs]);

    const handleExportCsv = () => {
        const headers = ['BatchCode,Product,Type,Priority,Status,Stage,QtyKg,ProgressPct,Deadline'];
        const rows = batches
            .slice(0, 100)
            .map(
                (b) =>
                    `${b.batchCode},"${b.productName}",${b.productType},${b.priority},${b.status},${b.currentStage},${b.quantityKg},${b.progressPct},${b.deliveryDeadline}`
            );
        const csv = [...headers, ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pharmaplan-report-${fromDate}-to-${toDate}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        setExportNotice(`Exported CSV report (${fromDate} to ${toDate}).`);
    };

    return (
        <AppLayout
            title="Reports & Analytics"
            breadcrumbs={[{ label: 'Planning & Management' }, { label: 'Reports & Analytics' }]}
        >
            <div className="space-y-5">
                <PageHeader
                    title="Manufacturing Reports & Performance Analytics"
                    subtitle="Comprehensive batch completion, machine & IBC utilization, target vs achievement, material consumption, and delay diagnostics."
                    actions={
                        <>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    window.print();
                                }}
                            >
                                <Printer className="h-3.5 w-3.5" />
                                Print / PDF
                            </Button>
                            <Button size="sm" onClick={handleExportCsv}>
                                <Download className="h-3.5 w-3.5" />
                                Export CSV
                            </Button>
                        </>
                    }
                />

                {/* Date Filter Strip */}
                <Card className="p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <Select
                                value={dateRange}
                                onValueChange={(v) => {
                                    setDateRange(v);
                                    if (v === 'today') {
                                        setFromDate('2026-12-18');
                                        setToDate('2026-12-18');
                                    } else if (v === '7d') {
                                        setFromDate('2026-12-12');
                                        setToDate('2026-12-18');
                                    } else {
                                        setFromDate('2026-12-01');
                                        setToDate('2026-12-18');
                                    }
                                }}
                            >
                                <SelectTrigger className="h-8 w-[180px] text-xs">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="today">Today (Dec 18, 2026)</SelectItem>
                                    <SelectItem value="7d">Last 7 Days</SelectItem>
                                    <SelectItem value="2026-12-01_2026-12-18">
                                        Month-to-Date (Dec 2026)
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <div className="flex items-center gap-1.5 text-xs">
                                <Input
                                    type="date"
                                    value={fromDate}
                                    onChange={(e) => setFromDate(e.target.value)}
                                    className="h-8 w-[140px] text-xs"
                                />
                                <span className="text-slate-400">to</span>
                                <Input
                                    type="date"
                                    value={toDate}
                                    onChange={(e) => setToDate(e.target.value)}
                                    className="h-8 w-[140px] text-xs"
                                />
                            </div>
                        </div>
                        {exportNotice && (
                            <span className="text-xs font-medium text-emerald-700 flex items-center gap-1">
                                <FileSpreadsheet className="h-3.5 w-3.5" />
                                {exportNotice}
                            </span>
                        )}
                    </div>
                </Card>

                {/* Top Summary KPIs */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <KpiCard
                        label="Batch Completion Rate"
                        value={`${summary.achievement.batchCompletionPct.toFixed(1)}%`}
                        subtext={`${summary.achievement.completedBatches} / ${summary.achievement.totalBatches} batches`}
                        accent="green"
                    />
                    <KpiCard
                        label="Avg Machine Utilization"
                        value={`${Math.round(machines.reduce((s, m) => s + m.utilizationPct, 0) / machines.length)}%`}
                        subtext={`${machines.length} tracked machines`}
                        accent="blue"
                    />
                    <KpiCard
                        label="IBC Fleet Utilization"
                        value={`${Math.round(((summary.ibcOverview.inUse + summary.ibcOverview.cleaning) / summary.ibcOverview.total) * 100)}%`}
                        subtext="Includes 90m post-comp CIP"
                        accent="indigo"
                    />
                    <KpiCard
                        label="Delayed Batches"
                        value={summary.productionOverview.delayedBatches}
                        subtext="4.2% of monthly plan"
                        accent="red"
                    />
                </div>

                <Tabs defaultValue="production">
                    <TabsList>
                        <TabsTrigger value="production">Target vs Achievement</TabsTrigger>
                        <TabsTrigger value="sections">Section Performance</TabsTrigger>
                        <TabsTrigger value="machines">Machine &amp; IBC Utilization</TabsTrigger>
                        <TabsTrigger value="materials">Material Consumption</TabsTrigger>
                        <TabsTrigger value="delayed">Delayed Batches Report</TabsTrigger>
                    </TabsList>

                    <TabsContent value="production">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Production Target vs Actual Output (Batches)</CardTitle>
                                    <CardDescription>Daily batch achievement across Dec 09 – Dec 18</CardDescription>
                                </CardHeader>
                                <CardContent className="h-72">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={summary.dailyTrend}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                                            <YAxis tick={{ fontSize: 11 }} />
                                            <Tooltip />
                                            <Legend />
                                            <Line
                                                type="monotone"
                                                dataKey="targetBatches"
                                                name="Target Batches"
                                                stroke="#94a3b8"
                                                strokeDasharray="4 4"
                                            />
                                            <Line
                                                type="monotone"
                                                dataKey="actualBatches"
                                                name="Actual Completed"
                                                stroke="#1d4ed8"
                                                strokeWidth={2}
                                            />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Batch Completion Summary (Million Units)</CardTitle>
                                    <CardDescription>Target vs actual output in millions of dosage units</CardDescription>
                                </CardHeader>
                                <CardContent className="h-72">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={summary.dailyTrend}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                                            <YAxis tick={{ fontSize: 11 }} />
                                            <Tooltip />
                                            <Legend />
                                            <Bar dataKey="targetUnitsM" name="Target (M)" fill="#cbd5e1" />
                                            <Bar dataKey="actualUnitsM" name="Actual (M)" fill="#10b981" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    <TabsContent value="sections">
                        <Card>
                            <CardHeader>
                                <CardTitle>Section-wise Performance &amp; Throughput</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                                            <tr>
                                                <th className="py-2 pr-4">Production Section</th>
                                                <th className="py-2 pr-4">Completed (MTD)</th>
                                                <th className="py-2 pr-4">Active Running</th>
                                                <th className="py-2 pr-4">Pending Queue</th>
                                                <th className="py-2">Capacity Load</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {summary.sectionWorkload.map((sw) => (
                                                <tr key={sw.section}>
                                                    <td className="py-2.5 pr-4 font-semibold text-slate-900">
                                                        {sw.section}
                                                    </td>
                                                    <td className="py-2.5 pr-4 tabular-nums font-medium text-emerald-700">
                                                        {sw.completed}
                                                    </td>
                                                    <td className="py-2.5 pr-4 tabular-nums text-blue-700">
                                                        {sw.running}
                                                    </td>
                                                    <td className="py-2.5 pr-4 tabular-nums">{sw.pending}</td>
                                                    <td className="py-2.5 tabular-nums font-semibold">
                                                        {sw.capacityPct}%
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="machines">
                        <Card>
                            <CardHeader>
                                <CardTitle>IBC Utilization by Container Capacity (50L – 1500L)</CardTitle>
                                <CardDescription>
                                    Tracks active production assignment vs 90-minute post-compression cleaning occupancy
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="h-72">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={ibcUtilizationBySize}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                        <XAxis dataKey="size" tick={{ fontSize: 11 }} />
                                        <YAxis tick={{ fontSize: 11 }} />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="active" name="In Use / Reserved" stackId="a" fill="#2563eb" />
                                        <Bar dataKey="cleaning" name="Cleaning (90m)" stackId="a" fill="#f59e0b" />
                                        <Bar dataKey="available" name="Available" stackId="a" fill="#10b981" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="materials">
                        <Card>
                            <CardHeader>
                                <CardTitle>Material Consumption &amp; Variance Report</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                                            <tr>
                                                <th className="py-2 pr-4">Batch</th>
                                                <th className="py-2 pr-4">Product</th>
                                                <th className="py-2 pr-4">Material</th>
                                                <th className="py-2 pr-4">Planned</th>
                                                <th className="py-2 pr-4">Consumed</th>
                                                <th className="py-2 pr-4">Variance</th>
                                                <th className="py-2">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {consumptions.map((c) => (
                                                <tr key={c.id}>
                                                    <td className="py-2.5 pr-4 font-mono font-semibold text-blue-700">
                                                        {c.batchCode}
                                                    </td>
                                                    <td className="py-2.5 pr-4">{c.productName}</td>
                                                    <td className="py-2.5 pr-4">{c.materialName}</td>
                                                    <td className="py-2.5 pr-4 tabular-nums">
                                                        {formatNumber(c.plannedQty)} {c.unit}
                                                    </td>
                                                    <td className="py-2.5 pr-4 tabular-nums">
                                                        {formatNumber(c.consumedQty, 1)} {c.unit}
                                                    </td>
                                                    <td className="py-2.5 pr-4 tabular-nums">
                                                        {c.varianceQty} {c.unit}
                                                    </td>
                                                    <td className="py-2.5">
                                                        <StatusBadge status={c.status} />
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="delayed">
                        <Card>
                            <CardHeader>
                                <CardTitle>Delayed Batches &amp; Root Cause Summary</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                                            <tr>
                                                <th className="py-2 pr-4">Batch ID</th>
                                                <th className="py-2 pr-4">Product</th>
                                                <th className="py-2 pr-4">Priority</th>
                                                <th className="py-2 pr-4">Stage</th>
                                                <th className="py-2 pr-4">Delay</th>
                                                <th className="py-2">Root Cause / Notes</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {delayedBatches.map((b) => (
                                                <tr key={b.id}>
                                                    <td className="py-2.5 pr-4 font-mono font-semibold text-blue-700">
                                                        {b.batchCode}
                                                    </td>
                                                    <td className="py-2.5 pr-4 font-medium">{b.productName}</td>
                                                    <td className="py-2.5 pr-4">
                                                        <StatusBadge status={b.priority} showDot={false} />
                                                    </td>
                                                    <td className="py-2.5 pr-4">{b.currentStage}</td>
                                                    <td className="py-2.5 pr-4 font-semibold text-red-700 tabular-nums">
                                                        +{b.delayMinutes ?? 60} min
                                                    </td>
                                                    <td className="py-2.5 text-slate-600">{b.delayReason}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </AppLayout>
    );
}
