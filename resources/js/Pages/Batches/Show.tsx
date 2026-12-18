import * as React from 'react';
import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    Box,
    Clock,
    Cpu,
    FlaskConical,
    GitBranch,
    History,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { PageHeader } from '@/Components/shared/PageHeader';
import { StatusBadge } from '@/Components/shared/StatusBadge';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Progress } from '@/Components/ui/progress';
import { erpService } from '@/services/erpService';
import { formatNumber } from '@/lib/utils';

interface Props {
    batchId: string;
}

export default function BatchShow({ batchId }: Props) {
    const batch = React.useMemo(() => erpService.getBatchById(batchId), [batchId]);

    return (
        <AppLayout
            title={`${batch.batchCode} — ${batch.productName}`}
            breadcrumbs={[
                { label: 'Planning & Management' },
                { label: 'Batch Planning', href: '/batches' },
                { label: batch.batchCode },
            ]}
        >
            <div className="space-y-5">
                <PageHeader
                    title={`${batch.batchCode} — ${batch.productName}`}
                    subtitle={`Product Code: ${batch.productCode} • Delivery Deadline: ${batch.deliveryDeadline}`}
                    ruleBadge={
                        <div className="flex flex-wrap items-center gap-1.5">
                            <StatusBadge status={batch.status} />
                            <StatusBadge status={batch.priority} showDot={false} />
                            <StatusBadge status={batch.productType} showDot={false} />
                        </div>
                    }
                    actions={
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/batches">
                                <ArrowLeft className="h-3.5 w-3.5" />
                                Back to Batches
                            </Link>
                        </Button>
                    }
                />

                {batch.delayReason && (
                    <Card className="border-red-200 bg-red-50/60 p-3.5 flex items-center gap-2.5 text-xs text-red-900">
                        <AlertTriangle className="h-4 w-4 text-red-600 shrink-0" />
                        <span>
                            <strong>Delay / Hold Alert ({batch.delayMinutes ?? 0} min):</strong>{' '}
                            {batch.delayReason}
                        </span>
                    </Card>
                )}

                {/* Key Metrics */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                    <Card className="p-3.5">
                        <p className="text-[11px] uppercase text-slate-500">Batch Quantity</p>
                        <p className="mt-1 text-base font-semibold text-slate-900 tabular-nums">
                            {batch.quantityKg} kg
                        </p>
                        <p className="text-xs text-slate-500 tabular-nums">
                            {formatNumber(batch.quantityUnits)} {batch.unitLabel}
                        </p>
                    </Card>
                    <Card className="p-3.5">
                        <p className="text-[11px] uppercase text-slate-500">Current Stage</p>
                        <p className="mt-1 text-base font-semibold text-blue-700">
                            {batch.currentStage}
                        </p>
                        <div className="mt-1.5 flex items-center gap-2">
                            <Progress value={batch.progressPct} className="h-1.5" />
                            <span className="text-[11px] font-semibold tabular-nums">
                                {batch.progressPct}%
                            </span>
                        </div>
                    </Card>
                    <Card className="p-3.5">
                        <p className="text-[11px] uppercase text-slate-500 flex items-center gap-1">
                            <FlaskConical className="h-3 w-3" /> Material Readiness
                        </p>
                        <div className="mt-1.5">
                            <StatusBadge status={batch.materialReadiness} />
                        </div>
                        {batch.sugarQaStatus && (
                            <p className="mt-1 text-[11px] text-slate-500">
                                Sugar QA: {batch.sugarQaStatus}
                            </p>
                        )}
                    </Card>
                    <Card className="p-3.5">
                        <p className="text-[11px] uppercase text-slate-500 flex items-center gap-1">
                            <Cpu className="h-3 w-3" /> Assigned Machine
                        </p>
                        <p className="mt-1 text-xs font-semibold text-slate-900">
                            {batch.assignedMachineName ?? 'Pending Scheduling'}
                        </p>
                        {batch.assignedMachineId && (
                            <Link
                                href={`/machines/${batch.assignedMachineId}`}
                                className="text-[11px] text-blue-700 hover:underline"
                            >
                                View Machine →
                            </Link>
                        )}
                    </Card>
                    <Card className="p-3.5">
                        <p className="text-[11px] uppercase text-slate-500 flex items-center gap-1">
                            <Box className="h-3 w-3" /> Assigned IBC
                        </p>
                        <p className="mt-1 font-mono text-sm font-semibold text-slate-900">
                            {batch.assignedIbcCode ?? `Req ${batch.requiredIbcSize}`}
                        </p>
                        <p className="text-[11px] text-slate-500">
                            {batch.ibcCleaningRequiredAfterCompression
                                ? '90m CIP clean after Compression'
                                : 'No post-comp clean'}
                        </p>
                    </Card>
                </div>

                {/* Stage-by-stage Routing Progress */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <GitBranch className="h-4 w-4 text-blue-700" />
                            Product-Specific Routing &amp; Stage Progress
                        </CardTitle>
                        <CardDescription>
                            Tracks machine assignment, IBC lock (Granulation → Compression), and Coating exemption
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {batch.stages.map((st) => (
                            <div
                                key={st.stepOrder}
                                className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-md border border-slate-200 p-3.5"
                            >
                                <div className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700">
                                            {st.stepOrder}
                                        </span>
                                        <span className="text-sm font-semibold text-slate-900">
                                            {st.stageName}
                                        </span>
                                        <StatusBadge status={st.status} />
                                        {st.requiresIbc ? (
                                            <Badge variant="purple" className="text-[10px]">
                                                IBC: {st.assignedIbcCode ?? batch.requiredIbcSize}
                                            </Badge>
                                        ) : (
                                            <Badge variant="secondary" className="text-[10px]">
                                                No IBC Required
                                            </Badge>
                                        )}
                                    </div>
                                    <p className="text-xs text-slate-500">
                                        Machine: <strong>{st.assignedMachineName ?? 'Pending'}</strong> •
                                        Planned: {st.plannedStart} → {st.plannedEnd}
                                    </p>
                                </div>
                                <div className="w-full md:w-36 space-y-1">
                                    <div className="flex justify-between text-[11px] tabular-nums">
                                        <span className="text-slate-500">Progress</span>
                                        <span className="font-semibold">{st.progressPct}%</span>
                                    </div>
                                    <Progress value={st.progressPct} className="h-1.5" />
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                {/* Batch Audit Timeline */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <History className="h-4 w-4 text-slate-600" />
                            Batch Execution Timeline
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {batch.timeline.map((ev) => (
                            <div
                                key={ev.id}
                                className="flex items-start gap-3 border-l-2 border-slate-200 pl-4"
                            >
                                <div className="space-y-0.5 flex-1">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="text-xs font-semibold text-slate-900">
                                            {ev.title}
                                        </span>
                                        <span className="text-[11px] text-slate-500 tabular-nums flex items-center gap-1">
                                            <Clock className="h-3 w-3" />
                                            {ev.timestamp}
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-600">{ev.details}</p>
                                    <p className="text-[11px] text-slate-400">
                                        {ev.stage} • {ev.actor}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
