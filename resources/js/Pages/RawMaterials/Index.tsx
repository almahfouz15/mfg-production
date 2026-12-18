import * as React from 'react';
import { type LegacyColumnDef } from '@tanstack/react-table/legacy';
import {
    AlertTriangle,
    ArrowDownToLine,
    ArrowUpFromLine,
    BookmarkCheck,
    FlaskConical,
    GitCommitHorizontal,
    History,
    PackageCheck,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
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
import { erpService } from '@/services/erpService';
import type {
    BatchMaterialConsumption,
    RawMaterial,
    ShortageAlert,
    StockMovement,
    WarehouseStockLot,
} from '@/types';
import { formatDateTime, formatNumber } from '@/lib/utils';

type ActionMode = 'receive' | 'issue' | 'reserve' | null;

export default function RawMaterialsIndex() {
    const [materials, setMaterials] = React.useState<RawMaterial[]>(() =>
        erpService.getRawMaterials()
    );
    const [lots, setLots] = React.useState<WarehouseStockLot[]>(() =>
        erpService.getWarehouseLots()
    );
    const [movements, setMovements] = React.useState<StockMovement[]>(() =>
        erpService.getStockMovements()
    );
    const [consumptions] = React.useState<BatchMaterialConsumption[]>(() =>
        erpService.getBatchMaterialConsumptions()
    );
    const [shortages] = React.useState<ShortageAlert[]>(() => erpService.getShortageAlerts());

    const [categoryFilter, setCategoryFilter] = React.useState('all');
    const [traceSearch, setTraceSearch] = React.useState('');

    // Modal state for Receiving / Issuing / Reservation
    const [actionMode, setActionMode] = React.useState<ActionMode>(null);
    const [selectedMaterialId, setSelectedMaterialId] = React.useState('MAT-001');
    const [actionQty, setActionQty] = React.useState('250');
    const [actionLot, setActionLot] = React.useState('LOT-2026-NEW');
    const [actionBatchCode, setActionBatchCode] = React.useState('B-2026-1190');
    const [actionNotes, setActionNotes] = React.useState('');

    const openAction = (mode: Exclude<ActionMode, null>, matId?: string) => {
        setActionMode(mode);
        if (matId) setSelectedMaterialId(matId);
        setActionLot(
            mode === 'receive' ? `RCV-${new Date().getTime().toString().slice(-5)}` : 'MET-2611-A1'
        );
        setActionQty('200');
        setActionNotes('');
    };

    const handleActionSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const qty = Math.max(1, Number(actionQty) || 0);
        const targetMat = materials.find((m) => m.id === selectedMaterialId);
        if (!targetMat || !actionMode) return;

        setMaterials((prev) =>
            prev.map((m) => {
                if (m.id !== targetMat.id) return m;
                if (actionMode === 'receive') {
                    return {
                        ...m,
                        quarantineQty: m.quarantineQty + qty,
                    };
                }
                if (actionMode === 'reserve') {
                    const take = Math.min(m.availableQty, qty);
                    return {
                        ...m,
                        availableQty: m.availableQty - take,
                        reservedQty: m.reservedQty + take,
                    };
                }
                // issue
                const take = Math.min(m.availableQty, qty);
                return {
                    ...m,
                    availableQty: m.availableQty - take,
                    issuedQty: m.issuedQty + take,
                };
            })
        );

        const newMove: StockMovement = {
            id: `MOV-${movements.length + 101}`,
            timestamp: new Date().toISOString().slice(0, 19),
            type:
                actionMode === 'receive'
                    ? 'Receiving'
                    : actionMode === 'reserve'
                      ? 'Reservation'
                      : 'Issuing',
            materialCode: targetMat.code,
            materialName: targetMat.name,
            lotNumber: actionLot,
            quantity: qty,
            unit: targetMat.unit,
            warehouseName:
                actionMode === 'receive'
                    ? 'QC Quarantine & Sampling Bay'
                    : targetMat.primaryWarehouseName,
            batchCode: actionMode === 'receive' ? undefined : actionBatchCode,
            performedBy: 'Kamrul Islam',
            notes:
                actionNotes ||
                (actionMode === 'receive'
                    ? 'Received into QC Quarantine pending assay release'
                    : actionMode === 'reserve'
                      ? `Reserved for scheduled batch ${actionBatchCode}`
                      : `Issued to Dispensing Booth for ${actionBatchCode}`),
        };
        setMovements((prev) => [newMove, ...prev]);

        if (actionMode === 'receive') {
            setLots((prev) => [
                {
                    id: `LOT-NEW-${prev.length + 1}`,
                    lotNumber: actionLot,
                    materialId: targetMat.id,
                    materialCode: targetMat.code,
                    materialName: targetMat.name,
                    warehouseId: 'WH-03',
                    warehouseName: 'QC Quarantine & Sampling Bay',
                    binLocation: 'Q-01-NEW',
                    availableQty: 0,
                    reservedQty: 0,
                    issuedQty: 0,
                    releasedQty: 0,
                    unit: targetMat.unit,
                    qaStatus: 'Pending QA',
                    expiryDate: '2028-12-31',
                    receivedDate: '2026-12-18',
                },
                ...prev,
            ]);
        }

        setActionMode(null);
    };

    const filteredMaterials = React.useMemo(
        () =>
            materials.filter((m) =>
                categoryFilter === 'all' ? true : m.category === categoryFilter
            ),
        [materials, categoryFilter]
    );

    const inventoryColumns: LegacyColumnDef<RawMaterial>[] = [
        {
            accessorKey: 'code',
            header: 'Material Code',
            cell: ({ row }) => (
                <span className="font-mono text-xs font-semibold text-blue-700">
                    {row.original.code}
                </span>
            ),
        },
        {
            accessorKey: 'name',
            header: 'Material Name',
            cell: ({ row }) => (
                <div>
                    <p className="font-medium text-slate-900">{row.original.name}</p>
                    <p className="text-[11px] text-slate-500">
                        {row.original.category} • {row.original.primaryWarehouseName}
                    </p>
                </div>
            ),
        },
        {
            accessorKey: 'availableQty',
            header: 'Available',
            cell: ({ row }) => (
                <span className="font-semibold text-emerald-700 tabular-nums">
                    {formatNumber(row.original.availableQty)} {row.original.unit}
                </span>
            ),
        },
        {
            accessorKey: 'reservedQty',
            header: 'Reserved',
            cell: ({ row }) => (
                <span className="font-medium text-indigo-700 tabular-nums">
                    {formatNumber(row.original.reservedQty)} {row.original.unit}
                </span>
            ),
        },
        {
            accessorKey: 'issuedQty',
            header: 'Issued',
            cell: ({ row }) => (
                <span className="font-medium text-blue-700 tabular-nums">
                    {formatNumber(row.original.issuedQty)} {row.original.unit}
                </span>
            ),
        },
        {
            accessorKey: 'releasedQty',
            header: 'QA Released Total',
            cell: ({ row }) => (
                <span className="font-medium text-slate-800 tabular-nums">
                    {formatNumber(row.original.releasedQty)} {row.original.unit}
                </span>
            ),
        },
        {
            accessorKey: 'shortageStatus',
            header: 'Status',
            cell: ({ row }) => <StatusBadge status={row.original.shortageStatus} />,
        },
        {
            id: 'actions',
            header: 'Quick Ops',
            enableSorting: false,
            cell: ({ row }) => (
                <div className="flex items-center gap-1">
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-7 px-2 text-[11px]"
                        onClick={() => openAction('reserve', row.original.id)}
                    >
                        Reserve
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-7 px-2 text-[11px]"
                        onClick={() => openAction('issue', row.original.id)}
                    >
                        Issue
                    </Button>
                </div>
            ),
        },
    ];

    const movementColumns: LegacyColumnDef<StockMovement>[] = [
        {
            accessorKey: 'timestamp',
            header: 'Timestamp',
            cell: ({ row }) => (
                <span className="text-xs text-slate-600 tabular-nums">
                    {formatDateTime(row.original.timestamp)}
                </span>
            ),
        },
        {
            accessorKey: 'type',
            header: 'Movement',
            cell: ({ row }) => <Badge variant="outline">{row.original.type}</Badge>,
        },
        {
            accessorKey: 'materialCode',
            header: 'Material & Lot',
            cell: ({ row }) => (
                <div>
                    <p className="font-medium text-slate-900">{row.original.materialName}</p>
                    <p className="font-mono text-[11px] text-slate-500">
                        {row.original.materialCode} • Lot {row.original.lotNumber}
                    </p>
                </div>
            ),
        },
        {
            accessorKey: 'quantity',
            header: 'Quantity',
            cell: ({ row }) => (
                <span className="font-semibold tabular-nums">
                    {formatNumber(row.original.quantity)} {row.original.unit}
                </span>
            ),
        },
        {
            accessorKey: 'batchCode',
            header: 'Batch Ref',
            cell: ({ row }) =>
                row.original.batchCode ? (
                    <span className="font-mono text-xs text-blue-700">
                        {row.original.batchCode}
                    </span>
                ) : (
                    <span className="text-slate-400">—</span>
                ),
        },
        {
            accessorKey: 'performedBy',
            header: 'Operator',
        },
        {
            accessorKey: 'notes',
            header: 'Notes',
            cell: ({ row }) => (
                <span className="text-xs text-slate-600">{row.original.notes}</span>
            ),
        },
    ];

    const tracedLots = lots.filter((l) => {
        if (!traceSearch.trim()) return true;
        const q = traceSearch.toLowerCase();
        return (
            l.lotNumber.toLowerCase().includes(q) ||
            l.materialCode.toLowerCase().includes(q) ||
            l.materialName.toLowerCase().includes(q)
        );
    });

    return (
        <AppLayout
            title="Raw Materials Management"
            breadcrumbs={[{ label: 'Assets' }, { label: 'Raw Materials' }]}
        >
            <div className="space-y-5">
                <PageHeader
                    title="Raw Material Inventory, Issuing & Traceability"
                    subtitle="Separate tracking for Available, Reserved, Issued, and QA-Released material balances prior to dispensing."
                    actions={
                        <>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openAction('receive')}
                            >
                                <ArrowDownToLine className="h-3.5 w-3.5" />
                                Material Receiving
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openAction('reserve')}
                            >
                                <BookmarkCheck className="h-3.5 w-3.5" />
                                Reserve Material
                            </Button>
                            <Button size="sm" onClick={() => openAction('issue')}>
                                <ArrowUpFromLine className="h-3.5 w-3.5" />
                                Issue to Dispensing
                            </Button>
                        </>
                    }
                />

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <KpiCard
                        label="Active Materials"
                        value={materials.length}
                        subtext="APIs, Excipients, Sugar, Coats"
                        icon={<FlaskConical className="h-4 w-4" />}
                        accent="blue"
                    />
                    <KpiCard
                        label="QA Released Stock"
                        value={`${formatNumber(materials.reduce((a, b) => a + b.releasedQty, 0))} kg/L`}
                        subtext="Cleared for dispensing"
                        icon={<PackageCheck className="h-4 w-4" />}
                        accent="green"
                    />
                    <KpiCard
                        label="Quarantine Hold"
                        value={`${formatNumber(materials.reduce((a, b) => a + b.quarantineQty, 0))} kg/L`}
                        subtext="Awaiting QC assay"
                        accent="amber"
                    />
                    <KpiCard
                        label="Shortage Alerts"
                        value={shortages.length}
                        subtext="2 Critical • 2 Warning"
                        icon={<AlertTriangle className="h-4 w-4" />}
                        accent="red"
                    />
                </div>

                <Tabs defaultValue="inventory">
                    <TabsList>
                        <TabsTrigger value="inventory">Raw Material Inventory</TabsTrigger>
                        <TabsTrigger value="shortages">
                            Shortage Alerts ({shortages.length})
                        </TabsTrigger>
                        <TabsTrigger value="consumption">Batch Consumption</TabsTrigger>
                        <TabsTrigger value="movements">Stock Movement History</TabsTrigger>
                        <TabsTrigger value="traceability">Lot / Batch Traceability</TabsTrigger>
                    </TabsList>

                    <TabsContent value="inventory">
                        <Card className="p-4">
                            <DataTable
                                data={filteredMaterials}
                                columns={inventoryColumns}
                                searchPlaceholder="Search material code or name..."
                                toolbarExtra={
                                    <Select
                                        value={categoryFilter}
                                        onValueChange={setCategoryFilter}
                                    >
                                        <SelectTrigger className="h-9 w-[180px] text-xs">
                                            <SelectValue placeholder="All Categories" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Categories</SelectItem>
                                            <SelectItem value="API">API</SelectItem>
                                            <SelectItem value="Excipient">Excipient</SelectItem>
                                            <SelectItem value="Binder / Disintegrant">
                                                Binder / Disintegrant
                                            </SelectItem>
                                            <SelectItem value="Coating Polymer">
                                                Coating Polymer
                                            </SelectItem>
                                            <SelectItem value="Sugar / Sweetener">
                                                Sugar / Sweetener
                                            </SelectItem>
                                            <SelectItem value="Solvent">Solvent</SelectItem>
                                        </SelectContent>
                                    </Select>
                                }
                                renderMobileCard={(m) => (
                                    <Card className="p-3 space-y-2">
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <p className="font-mono text-xs font-semibold text-blue-700">
                                                    {m.code}
                                                </p>
                                                <p className="text-sm font-semibold text-slate-900">
                                                    {m.name}
                                                </p>
                                            </div>
                                            <StatusBadge status={m.shortageStatus} />
                                        </div>
                                        <div className="grid grid-cols-2 gap-1.5 text-xs tabular-nums">
                                            <span>Avail: {formatNumber(m.availableQty)} {m.unit}</span>
                                            <span>Res: {formatNumber(m.reservedQty)} {m.unit}</span>
                                            <span>Issued: {formatNumber(m.issuedQty)} {m.unit}</span>
                                            <span>Rel: {formatNumber(m.releasedQty)} {m.unit}</span>
                                        </div>
                                    </Card>
                                )}
                            />
                        </Card>
                    </TabsContent>

                    <TabsContent value="shortages">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {shortages.map((s) => (
                                <Card
                                    key={s.id}
                                    className={`p-4 border-l-4 ${
                                        s.severity === 'critical'
                                            ? 'border-l-red-600'
                                            : 'border-l-amber-500'
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <p className="font-mono text-xs font-semibold text-blue-700">
                                                {s.materialCode}
                                            </p>
                                            <h3 className="text-sm font-semibold text-slate-900">
                                                {s.materialName}
                                            </h3>
                                        </div>
                                        <StatusBadge
                                            status={
                                                s.severity === 'critical'
                                                    ? 'Critical Shortage'
                                                    : 'Low Stock'
                                            }
                                        />
                                    </div>
                                    <div className="mt-3 grid grid-cols-3 gap-2 rounded bg-slate-50 p-2.5 text-xs tabular-nums">
                                        <div>
                                            <p className="text-[10px] text-slate-500">Required</p>
                                            <p className="font-semibold">{s.requiredQty} {s.unit}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-slate-500">Available</p>
                                            <p className="font-semibold text-amber-700">{s.availableQty} {s.unit}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-slate-500">Deficit</p>
                                            <p className="font-semibold text-red-700">-{s.deficitQty} {s.unit}</p>
                                        </div>
                                    </div>
                                    <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
                                        <span className="text-slate-500">Impacted Batches:</span>
                                        {s.impactedBatches.map((b) => (
                                            <Badge key={b} variant="outline" className="font-mono">
                                                {b}
                                            </Badge>
                                        ))}
                                    </div>
                                    <p className="mt-2 text-[11px] text-slate-500">
                                        Expected Replenishment: <strong>{s.expectedReplenishmentDate}</strong>
                                    </p>
                                </Card>
                            ))}
                        </div>
                    </TabsContent>

                    <TabsContent value="consumption">
                        <Card>
                            <CardHeader>
                                <CardTitle>Batch-wise Material Consumption &amp; Variance</CardTitle>
                                <CardDescription>
                                    Planned vs issued vs actual dispensed consumption per manufacturing batch
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                                            <tr>
                                                <th className="py-2 pr-4">Batch Code</th>
                                                <th className="py-2 pr-4">Product</th>
                                                <th className="py-2 pr-4">Material</th>
                                                <th className="py-2 pr-4">Lot</th>
                                                <th className="py-2 pr-4">Planned</th>
                                                <th className="py-2 pr-4">Issued</th>
                                                <th className="py-2 pr-4">Consumed</th>
                                                <th className="py-2">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {consumptions.map((c) => (
                                                <tr key={c.id}>
                                                    <td className="py-2.5 pr-4 font-mono font-semibold text-blue-700">
                                                        {c.batchCode}
                                                    </td>
                                                    <td className="py-2.5 pr-4 font-medium">{c.productName}</td>
                                                    <td className="py-2.5 pr-4">
                                                        {c.materialName} ({c.materialCode})
                                                    </td>
                                                    <td className="py-2.5 pr-4 font-mono">{c.lotNumber}</td>
                                                    <td className="py-2.5 pr-4 tabular-nums">{c.plannedQty} {c.unit}</td>
                                                    <td className="py-2.5 pr-4 tabular-nums">{c.issuedQty} {c.unit}</td>
                                                    <td className="py-2.5 pr-4 tabular-nums font-semibold">
                                                        {c.consumedQty} {c.unit}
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

                    <TabsContent value="movements">
                        <Card className="p-4">
                            <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-700">
                                <History className="h-4 w-4 text-blue-700" />
                                Stock Movement Ledger
                            </div>
                            <DataTable
                                data={movements}
                                columns={movementColumns}
                                searchPlaceholder="Search movements by lot, material, batch..."
                            />
                        </Card>
                    </TabsContent>

                    <TabsContent value="traceability">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <GitCommitHorizontal className="h-4 w-4 text-blue-700" />
                                    Lot / Batch Forward &amp; Backward Traceability
                                </CardTitle>
                                <CardDescription>
                                    Inspect vendor lots, QA release status, warehouse bin location, and expiry
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <Input
                                    value={traceSearch}
                                    onChange={(e) => setTraceSearch(e.target.value)}
                                    placeholder="Trace by Lot Number (e.g. MET-2611-A1) or Material Code..."
                                    className="max-w-sm"
                                />
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                                            <tr>
                                                <th className="py-2 pr-4">Lot Number</th>
                                                <th className="py-2 pr-4">Material</th>
                                                <th className="py-2 pr-4">Warehouse / Bin</th>
                                                <th className="py-2 pr-4">Available</th>
                                                <th className="py-2 pr-4">Reserved</th>
                                                <th className="py-2 pr-4">Issued</th>
                                                <th className="py-2 pr-4">Expiry</th>
                                                <th className="py-2">QA Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {tracedLots.map((lot) => (
                                                <tr key={lot.id}>
                                                    <td className="py-2.5 pr-4 font-mono font-semibold text-blue-700">
                                                        {lot.lotNumber}
                                                    </td>
                                                    <td className="py-2.5 pr-4">
                                                        <p className="font-medium text-slate-900">{lot.materialName}</p>
                                                        <p className="font-mono text-[10px] text-slate-500">{lot.materialCode}</p>
                                                    </td>
                                                    <td className="py-2.5 pr-4">
                                                        {lot.warehouseName} ({lot.binLocation})
                                                    </td>
                                                    <td className="py-2.5 pr-4 tabular-nums">{lot.availableQty} {lot.unit}</td>
                                                    <td className="py-2.5 pr-4 tabular-nums">{lot.reservedQty} {lot.unit}</td>
                                                    <td className="py-2.5 pr-4 tabular-nums">{lot.issuedQty} {lot.unit}</td>
                                                    <td className="py-2.5 pr-4 tabular-nums">{lot.expiryDate}</td>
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
                </Tabs>

                {/* Material Receiving / Issuing / Reservation Modal */}
                <Dialog open={actionMode !== null} onOpenChange={(o) => !o && setActionMode(null)}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>
                                {actionMode === 'receive'
                                    ? 'Material Receiving (Into QC Quarantine)'
                                    : actionMode === 'reserve'
                                      ? 'Reserve Raw Material for Batch'
                                      : 'Issue Raw Material to Dispensing'}
                            </DialogTitle>
                            <DialogDescription>
                                Updates client-side inventory balances and appends a movement audit record.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleActionSubmit} className="space-y-3.5">
                            <div className="space-y-1.5">
                                <Label>Material</Label>
                                <Select
                                    value={selectedMaterialId}
                                    onValueChange={setSelectedMaterialId}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {materials.map((m) => (
                                            <SelectItem key={m.id} value={m.id}>
                                                {m.code} — {m.name} (Avail: {m.availableQty} {m.unit})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label htmlFor="mat-qty">Quantity</Label>
                                    <Input
                                        id="mat-qty"
                                        type="number"
                                        value={actionQty}
                                        onChange={(e) => setActionQty(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="mat-lot">Lot Number</Label>
                                    <Input
                                        id="mat-lot"
                                        value={actionLot}
                                        onChange={(e) => setActionLot(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                            {actionMode !== 'receive' && (
                                <div className="space-y-1.5">
                                    <Label htmlFor="mat-batch">Target Batch Code</Label>
                                    <Input
                                        id="mat-batch"
                                        value={actionBatchCode}
                                        onChange={(e) => setActionBatchCode(e.target.value)}
                                        required
                                    />
                                </div>
                            )}
                            <div className="space-y-1.5">
                                <Label htmlFor="mat-notes">Notes</Label>
                                <Input
                                    id="mat-notes"
                                    value={actionNotes}
                                    onChange={(e) => setActionNotes(e.target.value)}
                                    placeholder="Optional COA / dispensing booth notes"
                                />
                            </div>
                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setActionMode(null)}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit">Confirm Transaction</Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
