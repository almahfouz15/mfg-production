import { Link, router } from '@inertiajs/react';
import { ArrowLeft, Box, CheckCircle2, Clock, History, Sparkles, Trash2 } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { PageHeader } from '@/Components/shared/PageHeader';
import { StatusBadge } from '@/Components/shared/StatusBadge';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import type { IbcRecord, IbcStatus } from '@/types';

interface Props {
    ibc: IbcRecord;
    allowedStatuses: IbcStatus[];
}

export default function IbcShow({ ibc, allowedStatuses = [] }: Props) {
    const status = ibc.status;

    return (
        <AppLayout
            title={ibc.ibcCode}
            breadcrumbs={[
                { label: 'Assets' },
                { label: 'IBC Management', href: '/ibcs' },
                { label: ibc.ibcCode },
            ]}
        >
            <div className="space-y-5">
                <PageHeader
                    title={`${ibc.ibcCode} — ${ibc.compatibilityGroup}`}
                    subtitle={`Current Location: ${ibc.currentLocation} • Last Cleaned: ${ibc.lastCleaningAt}`}
                    ruleBadge={
                        <div className="flex items-center gap-1.5">
                            <StatusBadge status={status} />
                            <Badge variant="warning" className="text-[11px]">
                                <Clock className="h-3 w-3" />
                                90-Min Post-Compression Cleaning Rule
                            </Badge>
                        </div>
                    }
                    actions={
                        <div className="flex items-center gap-2">
                            {status === 'Cleaning' && (
                                <Button
                                    size="sm"
                                    variant="success"
                                    onClick={() =>
                                        router.patch(
                                            `/ibcs/${ibc.id}/status`,
                                            { status: 'Available' },
                                            { preserveScroll: true }
                                        )
                                    }
                                >
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    Complete 90m Wash
                                </Button>
                            )}
                            {allowedStatuses.length > 0 && (
                                <Select
                                    value=""
                                    onValueChange={(next: IbcStatus) =>
                                        router.patch(
                                            `/ibcs/${ibc.id}/status`,
                                            { status: next },
                                            { preserveScroll: true }
                                        )
                                    }
                                >
                                    <SelectTrigger className="h-9 w-[190px] text-xs">
                                        <SelectValue placeholder="Change status to…" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {allowedStatuses.map((s) => (
                                            <SelectItem key={s} value={s}>
                                                {s}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                            <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:bg-red-50 hover:text-red-700"
                                onClick={() => {
                                    if (window.confirm(`Remove ${ibc.ibcCode} from the fleet?`)) {
                                        router.delete(`/ibcs/${ibc.id}`);
                                    }
                                }}
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                                Remove
                            </Button>
                            <Button variant="outline" size="sm" asChild>
                                <Link href="/ibcs">
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                    Back to IBCs
                                </Link>
                            </Button>
                        </div>
                    }
                />

                {/* Key Info Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <Card className="p-3.5">
                        <p className="text-[11px] uppercase text-slate-500">Capacity &amp; Grade</p>
                        <p className="mt-1 text-lg font-semibold text-slate-900">{ibc.size} (SS-316L)</p>
                        <p className="text-xs text-slate-500">{ibc.name} • {ibc.compatibilityGroup}</p>
                    </Card>
                    <Card className="p-3.5">
                        <p className="text-[11px] uppercase text-slate-500">Assigned Batch</p>
                        <p className="mt-1 text-lg font-semibold text-slate-900 font-mono">
                            {ibc.assignedBatchCode ?? 'Unassigned'}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                            {ibc.assignedProductName ?? 'Ready in clean staging'}
                        </p>
                    </Card>
                    <Card className="p-3.5">
                        <p className="text-[11px] uppercase text-slate-500">CIP Cleaning Duration</p>
                        <p className="mt-1 text-lg font-semibold text-amber-700 tabular-nums">
                            {ibc.cleaningDurationMinutes} minutes
                        </p>
                        <p className="text-xs text-slate-500">Mandatory after compression</p>
                    </Card>
                    <Card className="p-3.5">
                        <p className="text-[11px] uppercase text-slate-500">Next Available</p>
                        <p className="mt-1 text-sm font-semibold text-slate-900 pt-1">
                            {status === 'Available' ? 'Ready Now' : ibc.nextAvailableTime}
                        </p>
                        <p className="text-xs text-slate-500">Last clean: {ibc.lastCleaningAt}</p>
                    </Card>
                </div>

                {/* Lifecycle Rule Banner */}
                <Card className="border-blue-200 bg-blue-50/50 p-3.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-blue-900">
                        <Box className="h-4 w-4 text-blue-700 shrink-0" />
                        <span className="font-semibold">Manufacturing Lifecycle:</span>
                        <span>Dispensing (No IBC)</span>
                        <span>→</span>
                        <span className="font-medium">Granulation (IBC Assigned)</span>
                        <span>→</span>
                        <span className="font-medium">Blending (IBC Docked)</span>
                        <span>→</span>
                        <span className="font-medium">Compression (IBC Discharged)</span>
                        <span>→</span>
                        <Badge variant="warning">90m CIP Cleaning</Badge>
                        <span>→</span>
                        <span className="text-slate-600">Coating (No IBC)</span>
                    </div>
                </Card>

                <Tabs defaultValue="timeline">
                    <TabsList>
                        <TabsTrigger value="timeline">IBC Status Timeline</TabsTrigger>
                        <TabsTrigger value="cleaning">Cleaning History (90m CIP)</TabsTrigger>
                        <TabsTrigger value="assignments">Assignment History</TabsTrigger>
                    </TabsList>

                    <TabsContent value="timeline">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <History className="h-4 w-4 text-blue-700" />
                                    IBC Status &amp; Location Timeline
                                </CardTitle>
                                <CardDescription>Chronological state transitions and GMP operator logs</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {ibc.timeline.map((ev) => (
                                    <div key={ev.id} className="flex gap-3 border-l-2 border-slate-200 pl-4 pb-1">
                                        <div className="space-y-1 flex-1">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <StatusBadge status={ev.status} />
                                                    <span className="text-xs font-semibold text-slate-900">
                                                        {ev.location}
                                                    </span>
                                                </div>
                                                <span className="text-[11px] text-slate-500 tabular-nums">
                                                    {ev.timestamp}
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-600">{ev.notes}</p>
                                            <p className="text-[11px] text-slate-400">
                                                Operator: {ev.operator} {ev.batchCode ? `• Batch ${ev.batchCode}` : ''}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="cleaning">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Sparkles className="h-4 w-4 text-amber-600" />
                                    Post-Compression CIP Cleaning History
                                </CardTitle>
                                <CardDescription>90-minute validated cleaning cycles</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                                            <tr>
                                                <th className="py-2 pr-4">Start Time</th>
                                                <th className="py-2 pr-4">End Time</th>
                                                <th className="py-2 pr-4">Duration</th>
                                                <th className="py-2 pr-4">Previous Batch</th>
                                                <th className="py-2 pr-4">Method</th>
                                                <th className="py-2">Result</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {ibc.cleaningHistory.map((log) => (
                                                <tr key={log.id}>
                                                    <td className="py-2.5 pr-4 tabular-nums">{log.startedAt}</td>
                                                    <td className="py-2.5 pr-4 tabular-nums">{log.completedAt}</td>
                                                    <td className="py-2.5 pr-4 font-semibold text-amber-700 tabular-nums">
                                                        {log.durationMinutes} min
                                                    </td>
                                                    <td className="py-2.5 pr-4">
                                                        <span className="font-mono font-medium">{log.previousBatchCode}</span>
                                                        <p className="text-[10px] text-slate-500">{log.previousProductName}</p>
                                                    </td>
                                                    <td className="py-2.5 pr-4">{log.cleaningMethod}</td>
                                                    <td className="py-2.5">
                                                        <StatusBadge status={log.result} />
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="assignments">
                        <Card>
                            <CardHeader>
                                <CardTitle>Batch Assignment History</CardTitle>
                                <CardDescription>Continuous Granulation → Blending → Compression batch pairings</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                                            <tr>
                                                <th className="py-2 pr-4">Batch Code</th>
                                                <th className="py-2 pr-4">Product</th>
                                                <th className="py-2 pr-4">Stages Covered</th>
                                                <th className="py-2 pr-4">Assigned At</th>
                                                <th className="py-2">Released At</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {ibc.assignmentHistory.map((asn) => (
                                                <tr key={asn.id}>
                                                    <td className="py-2.5 pr-4 font-mono font-semibold text-blue-700">
                                                        {asn.batchCode}
                                                    </td>
                                                    <td className="py-2.5 pr-4 font-medium">{asn.productName}</td>
                                                    <td className="py-2.5 pr-4">{asn.stagesCovered}</td>
                                                    <td className="py-2.5 pr-4 tabular-nums">{asn.assignedAt}</td>
                                                    <td className="py-2.5 tabular-nums">
                                                        {asn.releasedAt ?? <Badge variant="default">Active</Badge>}
                                                    </td>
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
