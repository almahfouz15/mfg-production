import * as React from 'react';
import {
    ArrowRight,
    Candy,
    CheckCircle2,
    FlaskConical,
    Layers,
    PackageCheck,
    Plus,
    ShieldCheck,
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
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import { SectionWorkspace } from '@/Components/sections/SectionWorkspace';
import { erpService } from '@/services/erpService';
import type { RawSugarLot, SugarProcessBatch } from '@/types';
import { formatNumber } from '@/lib/utils';

const PIPELINE_STEPS = [
    'Raw Sugar Warehouse',
    'Sugar Issuing',
    'Milling Machine',
    'Separate Drying Machine',
    'Processed Sugar Warehouse',
    'QA Release',
    'PFS Dispensing',
] as const;

export default function SugarPreparation() {
    const [rawLots, setRawLots] = React.useState<RawSugarLot[]>(() =>
        erpService.getRawSugarLots()
    );
    const [sugarBatches, setSugarBatches] = React.useState<SugarProcessBatch[]>(() =>
        erpService.getSugarProcessBatches()
    );
    const machines = React.useMemo(
        () => erpService.getMachinesBySection('sugar-preparation'),
        []
    );

    const [issueOpen, setIssueOpen] = React.useState(false);
    const [selectedRawLot, setSelectedRawLot] = React.useState(rawLots[0]?.lotNumber ?? '');
    const [issueQty, setIssueQty] = React.useState('450');
    const [targetPfsBatch, setTargetPfsBatch] = React.useState('B-2026-1220');
    const [targetProduct, setTargetProduct] = React.useState('Amoxicillin PFS 250mg');

    const rawAvailableTotal = rawLots.reduce((s, l) => s + l.availableQtyKg, 0);
    const processedReleasedTotal = sugarBatches
        .filter((b) => b.qaStatus === 'Released')
        .reduce((s, b) => s + b.driedOutputQtyKg, 0);
    const pendingQaCount = sugarBatches.filter((b) => b.qaStatus === 'Pending QA').length;

    const handleApproveQa = (id: string) => {
        setSugarBatches((prev) =>
            prev.map((b) =>
                b.id === id
                    ? {
                          ...b,
                          qaStatus: 'Released',
                          currentStage: 'PFS Dispensing',
                          readyForPfsDispensing: true,
                          qaReleasedAt: '2026-12-18 16:45',
                          qaReleasedBy: 'Dr. Nusrat Jahan',
                      }
                    : b
            )
        );
    };

    const handleIssueSugar = (e: React.FormEvent) => {
        e.preventDefault();
        const qty = Math.max(50, Number(issueQty) || 400);
        const nextCode = `SUG-2026-0${95 + sugarBatches.length}`;

        setRawLots((prev) =>
            prev.map((l) =>
                l.lotNumber === selectedRawLot
                    ? {
                          ...l,
                          availableQtyKg: Math.max(0, l.availableQtyKg - qty),
                          issuedQtyKg: l.issuedQtyKg + qty,
                      }
                    : l
            )
        );

        const created: SugarProcessBatch = {
            id: nextCode,
            sugarBatchCode: nextCode,
            rawSugarLotNumber: selectedRawLot,
            targetPfsBatchCode: targetPfsBatch,
            targetProductName: targetProduct,
            currentStage: 'Sugar Issuing',
            issuedDate: '2026-12-18 16:50',
            inputQtyKg: qty,
            milledOutputQtyKg: 0,
            driedOutputQtyKg: 0,
            processLossKg: 0,
            processLossPct: 0,
            millingMachineId: 'MCH-SUG-03',
            millingMachineName: 'Sugar Jet Mill Micronizer 03',
            millingStatus: 'Scheduled',
            dryingMachineId: 'MCH-SUG-05',
            dryingMachineName: 'Separate Sugar Vacuum Dryer 02',
            dryingStatus: 'Scheduled',
            finalMoisturePct: 0.29,
            particleSizeD90Um: 175,
            processedWarehouseBin: 'Pending Processing',
            qaStatus: 'Pending QA',
            readyForPfsDispensing: false,
        };
        setSugarBatches((prev) => [created, ...prev]);
        setIssueOpen(false);
    };

    return (
        <AppLayout
            title="Sugar Preparation (PFS)"
            breadcrumbs={[{ label: 'Production Sections' }, { label: 'Sugar Preparation' }]}
        >
            <div className="space-y-5">
                <PageHeader
                    title="PFS Sugar Preparation & QA Release Workflow"
                    subtitle="Dedicated sucrose processing line: Raw Sugar WH → Issuing → Milling → Separate Drying → Processed Sugar WH → QA Release → PFS Dispensing."
                    ruleBadge={
                        <Badge variant="warning" className="text-[11px]">
                            PFS Dispensing Requires QA-Released Processed Sugar
                        </Badge>
                    }
                    actions={
                        <Button size="sm" onClick={() => setIssueOpen(true)}>
                            <Plus className="h-4 w-4" />
                            Issue Raw Sugar
                        </Button>
                    }
                />

                {/* 7-Stage Pipeline Visualization */}
                <Card className="p-3.5 overflow-x-auto">
                    <div className="flex items-center gap-1.5 min-w-[780px]">
                        {PIPELINE_STEPS.map((step, idx) => {
                            const count = sugarBatches.filter((b) => b.currentStage === step).length;
                            return (
                                <React.Fragment key={step}>
                                    <div className="flex-1 rounded-md border border-slate-200 bg-slate-50 p-2.5 text-center">
                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                            Stage {idx + 1}
                                        </p>
                                        <p className="text-xs font-semibold text-slate-900 mt-0.5">
                                            {step}
                                        </p>
                                        <Badge
                                            variant={count > 0 ? 'default' : 'secondary'}
                                            className="mt-1.5 text-[10px]"
                                        >
                                            {count} {count === 1 ? 'lot' : 'lots'}
                                        </Badge>
                                    </div>
                                    {idx < PIPELINE_STEPS.length - 1 && (
                                        <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </div>
                </Card>

                {/* Distinct Raw vs Processed KPIs */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <KpiCard
                        label="Raw Sugar Stock (Unprocessed)"
                        value={`${formatNumber(rawAvailableTotal)} kg`}
                        subtext="Central Raw Material WH"
                        icon={<Candy className="h-4 w-4" />}
                        accent="slate"
                    />
                    <KpiCard
                        label="Processed Sugar (QA Released)"
                        value={`${formatNumber(processedReleasedTotal, 1)} kg`}
                        subtext="Processed Sugar WH (WH-04)"
                        icon={<PackageCheck className="h-4 w-4" />}
                        accent="green"
                    />
                    <KpiCard
                        label="Pending QA Release"
                        value={pendingQaCount}
                        subtext="Blocking PFS Dispensing"
                        icon={<ShieldCheck className="h-4 w-4" />}
                        accent="amber"
                    />
                    <KpiCard
                        label="Avg Process Loss"
                        value="2.64%"
                        subtext="Milling + Separate Drying yield"
                        icon={<FlaskConical className="h-4 w-4" />}
                        accent="blue"
                    />
                </div>

                {/* Sugar Preparation Multi-Tab Interface */}
                <Tabs defaultValue="traceability">
                    <TabsList>
                        <TabsTrigger value="traceability">Sugar Traceability &amp; Loss</TabsTrigger>
                        <TabsTrigger value="raw-stock">Raw Sugar Stock</TabsTrigger>
                        <TabsTrigger value="issuing">Sugar Issuing</TabsTrigger>
                        <TabsTrigger value="milling">Milling Schedule</TabsTrigger>
                        <TabsTrigger value="drying">Drying Schedule</TabsTrigger>
                        <TabsTrigger value="processed">Processed Sugar Inventory</TabsTrigger>
                        <TabsTrigger value="qa">QA Release Status ({pendingQaCount})</TabsTrigger>
                        <TabsTrigger value="section-overview">Section Operations</TabsTrigger>
                    </TabsList>

                    {/* Tab 1: Full Traceability + Input/Output/Process Loss */}
                    <TabsContent value="traceability">
                        <Card>
                            <CardHeader>
                                <CardTitle>Sugar Batch Traceability (Input, Output &amp; Process Loss)</CardTitle>
                                <CardDescription>
                                    Tracks raw sucrose lot through Milling, Separate Drying, Processed WH bin, and PFS batch release
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                                            <tr>
                                                <th className="py-2 pr-3">Sugar Batch</th>
                                                <th className="py-2 pr-3">Raw Lot</th>
                                                <th className="py-2 pr-3">Target PFS Batch</th>
                                                <th className="py-2 pr-3">Current Stage</th>
                                                <th className="py-2 pr-3">Input Qty</th>
                                                <th className="py-2 pr-3">Milled Out</th>
                                                <th className="py-2 pr-3">Dried Out</th>
                                                <th className="py-2 pr-3">Process Loss</th>
                                                <th className="py-2">QA Release</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {sugarBatches.map((sb) => (
                                                <tr key={sb.id} className="hover:bg-slate-50/70">
                                                    <td className="py-2.5 pr-3 font-mono font-semibold text-blue-700">
                                                        {sb.sugarBatchCode}
                                                    </td>
                                                    <td className="py-2.5 pr-3 font-mono text-slate-600">
                                                        {sb.rawSugarLotNumber}
                                                    </td>
                                                    <td className="py-2.5 pr-3">
                                                        <p className="font-mono font-medium text-slate-800">
                                                            {sb.targetPfsBatchCode}
                                                        </p>
                                                        <p className="text-[10px] text-slate-500">
                                                            {sb.targetProductName}
                                                        </p>
                                                    </td>
                                                    <td className="py-2.5 pr-3">
                                                        <Badge variant="outline">{sb.currentStage}</Badge>
                                                    </td>
                                                    <td className="py-2.5 pr-3 tabular-nums font-medium">
                                                        {sb.inputQtyKg} kg
                                                    </td>
                                                    <td className="py-2.5 pr-3 tabular-nums">
                                                        {sb.milledOutputQtyKg > 0 ? `${sb.milledOutputQtyKg} kg` : '—'}
                                                    </td>
                                                    <td className="py-2.5 pr-3 tabular-nums font-semibold text-emerald-700">
                                                        {sb.driedOutputQtyKg > 0 ? `${sb.driedOutputQtyKg} kg` : '—'}
                                                    </td>
                                                    <td className="py-2.5 pr-3 tabular-nums text-amber-700">
                                                        {sb.processLossKg > 0
                                                            ? `${sb.processLossKg} kg (${sb.processLossPct}%)`
                                                            : '—'}
                                                    </td>
                                                    <td className="py-2.5">
                                                        <StatusBadge status={sb.qaStatus} />
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Tab 2: Raw Sugar Stock */}
                    <TabsContent value="raw-stock">
                        <Card>
                            <CardHeader>
                                <CardTitle>Raw Sugar Stock (Unprocessed Warehouse Lots)</CardTitle>
                                <CardDescription>
                                    Distinct from Processed Sugar Inventory — raw crystalline sucrose prior to milling and drying
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                                            <tr>
                                                <th className="py-2 pr-4">Raw Lot #</th>
                                                <th className="py-2 pr-4">Grade</th>
                                                <th className="py-2 pr-4">Warehouse Location</th>
                                                <th className="py-2 pr-4">Available</th>
                                                <th className="py-2 pr-4">Reserved</th>
                                                <th className="py-2 pr-4">Issued</th>
                                                <th className="py-2 pr-4">Moisture</th>
                                                <th className="py-2">QA Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {rawLots.map((lot) => (
                                                <tr key={lot.id}>
                                                    <td className="py-2.5 pr-4 font-mono font-semibold text-blue-700">
                                                        {lot.lotNumber}
                                                    </td>
                                                    <td className="py-2.5 pr-4 font-medium">{lot.grade}</td>
                                                    <td className="py-2.5 pr-4">{lot.warehouseLocation}</td>
                                                    <td className="py-2.5 pr-4 tabular-nums font-semibold text-emerald-700">
                                                        {formatNumber(lot.availableQtyKg)} kg
                                                    </td>
                                                    <td className="py-2.5 pr-4 tabular-nums">
                                                        {formatNumber(lot.reservedQtyKg)} kg
                                                    </td>
                                                    <td className="py-2.5 pr-4 tabular-nums">
                                                        {formatNumber(lot.issuedQtyKg)} kg
                                                    </td>
                                                    <td className="py-2.5 pr-4 tabular-nums">{lot.moisturePct}%</td>
                                                    <td className="py-2.5">
                                                        <StatusBadge status={lot.qaStatus} />
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Tab 3: Sugar Issuing */}
                    <TabsContent value="issuing">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle>Sugar Issuing Ledger</CardTitle>
                                    <CardDescription>
                                        Raw sugar weighed and transferred to Milling Machine hoppers
                                    </CardDescription>
                                </div>
                                <Button size="sm" onClick={() => setIssueOpen(true)}>
                                    <Plus className="h-3.5 w-3.5" />
                                    New Sugar Issue
                                </Button>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2.5">
                                    {sugarBatches.map((sb) => (
                                        <div
                                            key={sb.id}
                                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-md border border-slate-200 p-3 text-xs"
                                        >
                                            <div>
                                                <p className="font-semibold text-slate-900">
                                                    {sb.sugarBatchCode} ← Raw Lot {sb.rawSugarLotNumber}
                                                </p>
                                                <p className="text-slate-500">
                                                    Issued {sb.issuedDate} for {sb.targetPfsBatchCode} ({sb.targetProductName})
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className="font-semibold tabular-nums">
                                                    Input: {sb.inputQtyKg} kg
                                                </span>
                                                <Badge variant="outline">{sb.currentStage}</Badge>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Tab 4: Milling Schedule */}
                    <TabsContent value="milling">
                        <Card>
                            <CardHeader>
                                <CardTitle>Sugar Milling Machine Schedule</CardTitle>
                                <CardDescription>
                                    Pin Mill, Hammer Mill, and Jet Mill pulverization queue
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {sugarBatches.map((sb) => (
                                    <div
                                        key={sb.id}
                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-md border border-slate-200 p-3 text-xs"
                                    >
                                        <div>
                                            <p className="font-semibold text-slate-900">
                                                {sb.millingMachineName} — {sb.sugarBatchCode}
                                            </p>
                                            <p className="text-slate-500">
                                                Input: {sb.inputQtyKg} kg → Milled Output:{' '}
                                                {sb.milledOutputQtyKg > 0 ? `${sb.milledOutputQtyKg} kg` : 'Pending'}
                                            </p>
                                        </div>
                                        <StatusBadge status={sb.millingStatus} />
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Tab 5: Separate Drying Schedule */}
                    <TabsContent value="drying">
                        <Card>
                            <CardHeader>
                                <CardTitle>Separate Sugar Drying Machine Schedule</CardTitle>
                                <CardDescription>
                                    Dedicated fluid-bed &amp; vacuum sugar drying equipment (separate from milling)
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {sugarBatches.map((sb) => (
                                    <div
                                        key={sb.id}
                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-md border border-slate-200 p-3 text-xs"
                                    >
                                        <div>
                                            <p className="font-semibold text-slate-900">
                                                {sb.dryingMachineName} — {sb.sugarBatchCode}
                                            </p>
                                            <p className="text-slate-500">
                                                Moisture: {sb.finalMoisturePct}% • D90: {sb.particleSizeD90Um} µm • Dried Out:{' '}
                                                {sb.driedOutputQtyKg > 0 ? `${sb.driedOutputQtyKg} kg` : 'Pending'}
                                            </p>
                                        </div>
                                        <StatusBadge
                                            status={
                                                sb.dryingStatus === 'Pending Milling'
                                                    ? 'Pending'
                                                    : sb.dryingStatus
                                            }
                                        />
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Tab 6: Processed Sugar Inventory */}
                    <TabsContent value="processed">
                        <Card>
                            <CardHeader>
                                <CardTitle>Processed Sugar Warehouse Inventory (WH-04)</CardTitle>
                                <CardDescription>
                                    Milled &amp; dried sucrose stored in low-humidity annex (25–35% RH) prior to PFS dispensing
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                                            <tr>
                                                <th className="py-2 pr-4">Processed Sugar Batch</th>
                                                <th className="py-2 pr-4">Warehouse Bin</th>
                                                <th className="py-2 pr-4">Net Output Qty</th>
                                                <th className="py-2 pr-4">Moisture</th>
                                                <th className="py-2 pr-4">QA Status</th>
                                                <th className="py-2">PFS Dispensing Eligible</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {sugarBatches
                                                .filter((b) => b.driedOutputQtyKg > 0)
                                                .map((sb) => (
                                                    <tr key={sb.id}>
                                                        <td className="py-2.5 pr-4 font-mono font-semibold text-blue-700">
                                                            {sb.sugarBatchCode}
                                                        </td>
                                                        <td className="py-2.5 pr-4 font-mono">
                                                            {sb.processedWarehouseBin}
                                                        </td>
                                                        <td className="py-2.5 pr-4 font-semibold tabular-nums">
                                                            {sb.driedOutputQtyKg} kg
                                                        </td>
                                                        <td className="py-2.5 pr-4 tabular-nums">
                                                            {sb.finalMoisturePct}%
                                                        </td>
                                                        <td className="py-2.5 pr-4">
                                                            <StatusBadge status={sb.qaStatus} />
                                                        </td>
                                                        <td className="py-2.5">
                                                            {sb.readyForPfsDispensing ? (
                                                                <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                                                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                                                    Ready for PFS Dispensing
                                                                </span>
                                                            ) : (
                                                                <span className="text-amber-700 font-medium">
                                                                    Blocked — Pending QA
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
                    </TabsContent>

                    {/* Tab 7: QA Release Status */}
                    <TabsContent value="qa">
                        <Card>
                            <CardHeader>
                                <CardTitle>Processed Sugar QA Release Queue</CardTitle>
                                <CardDescription>
                                    PFS Dispensing cannot begin until QA verifies moisture ≤0.20% and particle size D90
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {sugarBatches.map((sb) => (
                                    <div
                                        key={sb.id}
                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-md border border-slate-200 p-3.5"
                                    >
                                        <div className="space-y-1 text-xs">
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono font-semibold text-blue-700">
                                                    {sb.sugarBatchCode}
                                                </span>
                                                <StatusBadge status={sb.qaStatus} />
                                                <span className="text-slate-500">
                                                    For {sb.targetPfsBatchCode} ({sb.targetProductName})
                                                </span>
                                            </div>
                                            <p className="text-slate-600">
                                                Moisture: <strong>{sb.finalMoisturePct}%</strong> • D90:{' '}
                                                <strong>{sb.particleSizeD90Um} µm</strong> • Loss:{' '}
                                                {sb.processLossPct}% ({sb.processLossKg} kg)
                                            </p>
                                            {sb.qaReleasedAt && (
                                                <p className="text-[11px] text-emerald-700">
                                                    Released by {sb.qaReleasedBy} at {sb.qaReleasedAt}
                                                </p>
                                            )}
                                        </div>
                                        {sb.qaStatus === 'Pending QA' && sb.driedOutputQtyKg > 0 && (
                                            <Button
                                                size="sm"
                                                variant="success"
                                                onClick={() => handleApproveQa(sb.id)}
                                            >
                                                <ShieldCheck className="h-3.5 w-3.5" />
                                                Approve QA Release
                                            </Button>
                                        )}
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Tab 8: Standard Section Overview */}
                    <TabsContent value="section-overview">
                        <SectionWorkspace
                            sectionId="sugar-preparation"
                            title="Sugar Preparation Equipment & Batches"
                            subtitle={`${machines.length} milling and separate drying units supporting PFS dispensing`}
                            ruleSummary="Milling + Separate Drying + QA Release"
                            resourceNote="Processed sugar warehouse inventory must hold QA Released status before PFS Dispensing starts."
                        />
                    </TabsContent>
                </Tabs>

                {/* Issue Raw Sugar Modal */}
                <Dialog open={issueOpen} onOpenChange={setIssueOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Issue Raw Sugar to Milling Machine</DialogTitle>
                            <DialogDescription>
                                Transfers raw sucrose from Central WH to Sugar Milling and creates a traceable sugar batch.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleIssueSugar} className="space-y-3.5">
                            <div className="space-y-1.5">
                                <Label>Source Raw Sugar Lot</Label>
                                <Select value={selectedRawLot} onValueChange={setSelectedRawLot}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {rawLots
                                            .filter((r) => r.qaStatus === 'Released')
                                            .map((r) => (
                                                <SelectItem key={r.id} value={r.lotNumber}>
                                                    {r.lotNumber} (Avail: {formatNumber(r.availableQtyKg)} kg)
                                                </SelectItem>
                                            ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label htmlFor="sug-qty">Issue Quantity (kg)</Label>
                                    <Input
                                        id="sug-qty"
                                        type="number"
                                        value={issueQty}
                                        onChange={(e) => setIssueQty(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="sug-pfs">Target PFS Batch</Label>
                                    <Input
                                        id="sug-pfs"
                                        value={targetPfsBatch}
                                        onChange={(e) => setTargetPfsBatch(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="sug-prd">Target PFS Product</Label>
                                <Input
                                    id="sug-prd"
                                    value={targetProduct}
                                    onChange={(e) => setTargetProduct(e.target.value)}
                                    required
                                />
                            </div>
                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setIssueOpen(false)}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit">Issue &amp; Queue Milling</Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
