import * as React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowLeft, Box, CheckCircle2, Clock, Cpu, FlaskConical, GitBranch } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { PageHeader } from '@/Components/shared/PageHeader';
import { StatusBadge } from '@/Components/shared/StatusBadge';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Switch } from '@/Components/ui/switch';
import { erpService } from '@/services/erpService';
import { formatMinutes, formatNumber } from '@/lib/utils';

interface Props {
    productId: string;
}

export default function ProductShow({ productId }: Props) {
    const baseProduct = React.useMemo(() => erpService.getProductById(productId), [productId]);
    const machines = React.useMemo(() => erpService.getMachines(), []);
    const machineMap = React.useMemo(() => new Map(machines.map((m) => [m.id, m])), [machines]);

    const [routingSteps, setRoutingSteps] = React.useState(baseProduct.routing);
    const [sugarRequired, setSugarRequired] = React.useState(baseProduct.requiresSugarPreparation);

    const toggleStepRequired = (stepOrder: number) => {
        setRoutingSteps((prev) =>
            prev.map((s) => (s.stepOrder === stepOrder ? { ...s, required: !s.required } : s))
        );
    };

    const activeTotalMinutes = routingSteps
        .filter((r) => r.required)
        .reduce((acc, r) => acc + r.estimatedMinutes, 0);

    return (
        <AppLayout
            title={`${baseProduct.code} — ${baseProduct.name}`}
            breadcrumbs={[
                { label: 'Assets' },
                { label: 'Products', href: '/products' },
                { label: baseProduct.code },
            ]}
        >
            <div className="space-y-5">
                <PageHeader
                    title={`${baseProduct.name} (${baseProduct.code})`}
                    subtitle={`${baseProduct.dosageForm} • ${baseProduct.granulationType} • ${baseProduct.blendingStepsCount}-step blending`}
                    ruleBadge={
                        <div className="flex items-center gap-1.5">
                            <StatusBadge status={baseProduct.productType} showDot={false} />
                            <StatusBadge status={baseProduct.status} />
                        </div>
                    }
                    actions={
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/products">
                                <ArrowLeft className="h-3.5 w-3.5" />
                                Back to Products
                            </Link>
                        </Button>
                    }
                />

                {/* Top Spec Summary */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <Card className="p-3.5">
                        <p className="text-[11px] uppercase tracking-wider text-slate-500">Batch Size</p>
                        <p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
                            {baseProduct.batchSizeKg} kg
                        </p>
                        <p className="text-xs text-slate-500 tabular-nums">
                            {formatNumber(baseProduct.batchSizeUnits)} {baseProduct.unitLabel}
                        </p>
                    </Card>
                    <Card className="p-3.5">
                        <p className="text-[11px] uppercase tracking-wider text-slate-500">Required IBC</p>
                        <p className="mt-1 text-lg font-semibold text-slate-900">
                            {baseProduct.requiredIbcSize}
                        </p>
                        <p className="text-xs text-slate-500 truncate">{baseProduct.ibcCompatibilityGroup}</p>
                    </Card>
                    <Card className="p-3.5">
                        <p className="text-[11px] uppercase tracking-wider text-slate-500">Total Processing</p>
                        <p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
                            {formatMinutes(activeTotalMinutes)}
                        </p>
                        <p className="text-xs text-slate-500">
                            {routingSteps.filter((r) => r.required).length} active stages
                        </p>
                    </Card>
                    <Card className="p-3.5">
                        <p className="text-[11px] uppercase tracking-wider text-slate-500">Sugar Preparation</p>
                        <div className="mt-1.5 flex items-center justify-between">
                            <span className="text-sm font-semibold text-slate-900">
                                {sugarRequired ? 'Required (PFS)' : 'Not Required'}
                            </span>
                            <Switch checked={sugarRequired} onCheckedChange={setSugarRequired} />
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1">
                            QA-released processed sugar gate
                        </p>
                    </Card>
                </div>

                {/* Configurable Production Routing */}
                <Card>
                    <CardHeader className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-2">
                                <GitBranch className="h-4 w-4 text-blue-700" />
                                Configurable Production Routing &amp; Eligible Machines
                            </CardTitle>
                            <CardDescription>
                                Product-specific stage sequence. Toggle optional stages (such as Coating) and review IBC lock rules.
                            </CardDescription>
                        </div>
                        <Badge variant="outline" className="text-[11px]">
                            IBC assigned Granulation → Compression
                        </Badge>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {routingSteps.map((step) => (
                            <div
                                key={step.stepOrder}
                                className={`rounded-md border p-3.5 transition-colors ${
                                    step.required
                                        ? 'border-slate-200 bg-white'
                                        : 'border-dashed border-slate-200 bg-slate-50/70 opacity-65'
                                }`}
                            >
                                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                                    <div className="flex items-start gap-3">
                                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 border border-blue-200 text-xs font-bold text-blue-700">
                                            {step.stepOrder}
                                        </div>
                                        <div className="space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-sm font-semibold text-slate-900">
                                                    {step.stageName}
                                                </span>
                                                {step.requiresIbc ? (
                                                    <Badge variant="purple" className="text-[10px]">
                                                        <Box className="h-3 w-3" />
                                                        IBC Required ({baseProduct.requiredIbcSize})
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="secondary" className="text-[10px]">
                                                        No IBC Required
                                                    </Badge>
                                                )}
                                                <span className="inline-flex items-center gap-1 text-xs text-slate-500 tabular-nums">
                                                    <Clock className="h-3 w-3" />
                                                    {formatMinutes(step.estimatedMinutes)}
                                                </span>
                                            </div>
                                            {step.notes && (
                                                <p className="text-xs text-slate-500">{step.notes}</p>
                                            )}
                                            <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                                <span className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                                                    <Cpu className="h-3 w-3" /> Eligible:
                                                </span>
                                                {step.eligibleMachineIds.map((mId) => {
                                                    const m = machineMap.get(mId);
                                                    return (
                                                        <Link
                                                            key={mId}
                                                            href={`/machines/${mId}`}
                                                            className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:border-blue-300 hover:text-blue-700"
                                                        >
                                                            {m ? `${m.machineCode} (${m.status})` : mId}
                                                        </Link>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                                        <span className="text-xs text-slate-500">
                                            {step.required ? 'Enabled' : 'Skipped'}
                                        </span>
                                        <Switch
                                            checked={step.required}
                                            onCheckedChange={() => toggleStepRequired(step.stepOrder)}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                {/* Raw Material Requirements BOM */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <FlaskConical className="h-4 w-4 text-emerald-700" />
                            Standard Raw Material Requirements (Per Batch)
                        </CardTitle>
                        <CardDescription>
                            All listed materials must be QA-released and available before Dispensing release
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                                    <tr>
                                        <th className="py-2 pr-4">Material Code</th>
                                        <th className="py-2 pr-4">Material Name</th>
                                        <th className="py-2 pr-4">Qty / Batch</th>
                                        <th className="py-2">Special Gate</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {baseProduct.materialRequirements.map((mat) => (
                                        <tr key={mat.materialId}>
                                            <td className="py-2.5 pr-4 font-mono font-semibold text-blue-700">
                                                {mat.materialCode}
                                            </td>
                                            <td className="py-2.5 pr-4 font-medium text-slate-800">
                                                {mat.materialName}
                                            </td>
                                            <td className="py-2.5 pr-4 tabular-nums font-semibold">
                                                {mat.qtyPerBatch} {mat.unit}
                                            </td>
                                            <td className="py-2.5">
                                                {mat.isSugar ? (
                                                    <Badge variant="warning">
                                                        Processed Sugar QA Release Required
                                                    </Badge>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                                        Standard Dispensing Check
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
