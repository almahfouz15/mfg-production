import * as React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowLeft, Calendar, CheckCircle2, Cpu, Wrench } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { PageHeader } from '@/Components/shared/PageHeader';
import { StatusBadge } from '@/Components/shared/StatusBadge';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import { erpService } from '@/services/erpService';

interface Props {
    machineId: string;
}

export default function MachineShow({ machineId }: Props) {
    const machine = React.useMemo(() => erpService.getMachineById(machineId), [machineId]);
    const allProducts = React.useMemo(() => erpService.getProducts(), []);
    const qualifiedProducts = React.useMemo(
        () => allProducts.filter((p) => machine.qualifiedProductIds.includes(p.id)),
        [allProducts, machine.qualifiedProductIds]
    );

    return (
        <AppLayout
            title={`${machine.machineCode} — ${machine.name}`}
            breadcrumbs={[
                { label: 'Assets' },
                { label: 'Machine Management', href: '/machines' },
                { label: machine.machineCode },
            ]}
        >
            <div className="space-y-5">
                <PageHeader
                    title={`${machine.name} (${machine.machineCode})`}
                    subtitle={`${machine.sectionLabel} • ${machine.subType} • Capacity: ${machine.capacityLabel}`}
                    ruleBadge={<StatusBadge status={machine.status} />}
                    actions={
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/machines">
                                <ArrowLeft className="h-3.5 w-3.5" />
                                Back to Machines
                            </Link>
                        </Button>
                    }
                />

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <Card className="p-3.5">
                        <p className="text-[11px] uppercase text-slate-500">Current Batch</p>
                        <p className="mt-1 text-base font-semibold font-mono text-slate-900">
                            {machine.currentBatchCode ?? 'None'}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                            {machine.currentProductName ?? machine.availabilityLabel}
                        </p>
                    </Card>
                    <Card className="p-3.5">
                        <p className="text-[11px] uppercase text-slate-500">Next Available</p>
                        <p className="mt-1 text-base font-semibold text-slate-900">
                            {machine.nextAvailableAt}
                        </p>
                        <p className="text-xs text-slate-500">Utilization: {machine.utilizationPct}%</p>
                    </Card>
                    <Card className="p-3.5">
                        <p className="text-[11px] uppercase text-slate-500">Last Maintenance</p>
                        <p className="mt-1 text-base font-semibold text-slate-900 tabular-nums">
                            {machine.lastMaintenanceDate}
                        </p>
                        <p className="text-xs text-slate-500">GMP Calibration OK</p>
                    </Card>
                    <Card className="p-3.5">
                        <p className="text-[11px] uppercase text-slate-500">Next Scheduled PM</p>
                        <p className="mt-1 text-base font-semibold text-amber-700 tabular-nums">
                            {machine.nextMaintenanceDate}
                        </p>
                        <p className="text-xs text-slate-500">4-hr preventive window</p>
                    </Card>
                </div>

                <Tabs defaultValue="availability">
                    <TabsList>
                        <TabsTrigger value="availability">Availability Calendar</TabsTrigger>
                        <TabsTrigger value="maintenance">Maintenance History</TabsTrigger>
                        <TabsTrigger value="qualification">
                            Product Qualification ({qualifiedProducts.length})
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="availability">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4 text-blue-700" />
                                    Shift-Level Machine Availability Calendar
                                </CardTitle>
                                <CardDescription>
                                    Allocated production runs, CIP cleaning, PM blocks, and open booking windows
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {machine.scheduleSlots.map((slot) => (
                                    <div
                                        key={slot.id}
                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-md border border-slate-200 p-3"
                                    >
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-semibold text-slate-900">
                                                    {slot.date} • {slot.shift}
                                                </span>
                                                <StatusBadge
                                                    status={
                                                        slot.slotType === 'Available'
                                                            ? 'Available'
                                                            : slot.slotType === 'Preventive Maintenance'
                                                              ? 'Maintenance'
                                                              : slot.slotType === 'Cleaning'
                                                                ? 'Cleaning'
                                                                : 'Running'
                                                    }
                                                />
                                            </div>
                                            <p className="text-xs text-slate-500 mt-1">
                                                {slot.batchCode
                                                    ? `Assigned: ${slot.batchCode} (${slot.productName})`
                                                    : 'Open capacity slot eligible for scheduling'}
                                            </p>
                                        </div>
                                        <span className="text-xs font-semibold text-slate-700 tabular-nums">
                                            Load: {slot.utilizationPct}%
                                        </span>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="maintenance">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Wrench className="h-4 w-4 text-amber-600" />
                                    Maintenance &amp; Breakdown History
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                                            <tr>
                                                <th className="py-2 pr-4">Date</th>
                                                <th className="py-2 pr-4">Type</th>
                                                <th className="py-2 pr-4">Summary</th>
                                                <th className="py-2 pr-4">Technician</th>
                                                <th className="py-2 pr-4">Downtime</th>
                                                <th className="py-2">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {machine.maintenanceLogs.map((log) => (
                                                <tr key={log.id}>
                                                    <td className="py-2.5 pr-4 tabular-nums">{log.date}</td>
                                                    <td className="py-2.5 pr-4">
                                                        <Badge variant="outline">{log.type}</Badge>
                                                    </td>
                                                    <td className="py-2.5 pr-4">{log.summary}</td>
                                                    <td className="py-2.5 pr-4">{log.technician}</td>
                                                    <td className="py-2.5 pr-4 tabular-nums">{log.downtimeMinutes} min</td>
                                                    <td className="py-2.5">
                                                        <StatusBadge status={log.status} />
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="qualification">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Cpu className="h-4 w-4 text-emerald-700" />
                                    Qualified Products Matrix
                                </CardTitle>
                                <CardDescription>
                                    Only validated products listed below may be scheduled on {machine.machineCode}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {qualifiedProducts.map((p) => (
                                        <Link
                                            key={p.id}
                                            href={`/products/${p.id}`}
                                            className="flex items-center justify-between rounded-md border border-slate-200 p-3 hover:border-blue-300 hover:bg-slate-50/50"
                                        >
                                            <div>
                                                <p className="font-mono text-xs font-semibold text-blue-700">
                                                    {p.code}
                                                </p>
                                                <p className="text-sm font-medium text-slate-900">{p.name}</p>
                                                <p className="text-[11px] text-slate-500">
                                                    {p.granulationType} • IBC {p.requiredIbcSize}
                                                </p>
                                            </div>
                                            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                                                <CheckCircle2 className="h-4 w-4" />
                                                Qualified
                                            </span>
                                        </Link>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </AppLayout>
    );
}
