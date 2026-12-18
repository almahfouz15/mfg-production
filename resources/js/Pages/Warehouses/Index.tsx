import * as React from 'react';
import { type LegacyColumnDef } from '@tanstack/react-table/legacy';
import { ArrowLeftRight, Thermometer, Warehouse as WarehouseIcon } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { DataTable } from '@/Components/shared/DataTable';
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
import { Progress } from '@/Components/ui/progress';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { erpService } from '@/services/erpService';
import type { WarehouseStockLot } from '@/types';
import { formatNumber } from '@/lib/utils';

export default function WarehousesIndex() {
    const warehouses = React.useMemo(() => erpService.getWarehouses(), []);
    const [lots, setLots] = React.useState<WarehouseStockLot[]>(() =>
        erpService.getWarehouseLots()
    );
    const [selectedWh, setSelectedWh] = React.useState<string>('all');
    const [transferOpen, setTransferOpen] = React.useState(false);
    const [transferLotId, setTransferLotId] = React.useState(lots[0]?.id ?? '');
    const [targetWhId, setTargetWhId] = React.useState('WH-05');
    const [targetBin, setTargetBin] = React.useState('STG-02-01');

    const filteredLots = React.useMemo(
        () =>
            lots.filter((l) => (selectedWh === 'all' ? true : l.warehouseId === selectedWh)),
        [lots, selectedWh]
    );

    const handleTransfer = (e: React.FormEvent) => {
        e.preventDefault();
        const wh = warehouses.find((w) => w.id === targetWhId);
        if (!wh) return;
        setLots((prev) =>
            prev.map((l) =>
                l.id === transferLotId
                    ? { ...l, warehouseId: wh.id, warehouseName: wh.name, binLocation: targetBin }
                    : l
            )
        );
        setTransferOpen(false);
    };

    const columns: LegacyColumnDef<WarehouseStockLot>[] = [
        {
            accessorKey: 'lotNumber',
            header: 'Lot Number',
            cell: ({ row }) => (
                <span className="font-mono text-xs font-semibold text-blue-700">
                    {row.original.lotNumber}
                </span>
            ),
        },
        {
            accessorKey: 'materialName',
            header: 'Material',
            cell: ({ row }) => (
                <div>
                    <p className="font-medium text-slate-900">{row.original.materialName}</p>
                    <p className="font-mono text-[10px] text-slate-500">
                        {row.original.materialCode}
                    </p>
                </div>
            ),
        },
        {
            accessorKey: 'warehouseName',
            header: 'Warehouse & Bin',
            cell: ({ row }) => (
                <div>
                    <p className="text-xs font-medium text-slate-800">
                        {row.original.warehouseName}
                    </p>
                    <Badge variant="outline" className="mt-0.5 font-mono text-[10px]">
                        Bin {row.original.binLocation}
                    </Badge>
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
                <span className="text-indigo-700 tabular-nums">
                    {formatNumber(row.original.reservedQty)} {row.original.unit}
                </span>
            ),
        },
        {
            accessorKey: 'issuedQty',
            header: 'Issued',
            cell: ({ row }) => (
                <span className="text-blue-700 tabular-nums">
                    {formatNumber(row.original.issuedQty)} {row.original.unit}
                </span>
            ),
        },
        {
            accessorKey: 'releasedQty',
            header: 'Released',
            cell: ({ row }) => (
                <span className="text-slate-700 tabular-nums">
                    {formatNumber(row.original.releasedQty)} {row.original.unit}
                </span>
            ),
        },
        {
            accessorKey: 'qaStatus',
            header: 'QA Status',
            cell: ({ row }) => <StatusBadge status={row.original.qaStatus} />,
        },
    ];

    return (
        <AppLayout
            title="Warehouses Management"
            breadcrumbs={[{ label: 'Assets' }, { label: 'Warehouses' }]}
        >
            <div className="space-y-5">
                <PageHeader
                    title="GMP Warehouses & Storage Zones"
                    subtitle="Monitor 5 controlled pharmaceutical storage facilities including Cold Room (2–8°C), Quarantine, and Low-Humidity Processed Sugar WH."
                    actions={
                        <Button size="sm" onClick={() => setTransferOpen(true)}>
                            <ArrowLeftRight className="h-3.5 w-3.5" />
                            Internal Bin Transfer
                        </Button>
                    }
                />

                {/* Warehouse Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
                    {warehouses.map((wh) => {
                        const occupancyPct = Math.round((wh.occupiedBins / wh.totalBins) * 100);
                        const selected = selectedWh === wh.id;
                        return (
                            <Card
                                key={wh.id}
                                onClick={() => setSelectedWh(selected ? 'all' : wh.id)}
                                className={`p-3.5 cursor-pointer transition-colors ${
                                    selected ? 'border-blue-600 ring-1 ring-blue-600' : 'hover:border-blue-300'
                                }`}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <span className="font-mono text-[10px] font-semibold text-blue-700">
                                            {wh.code}
                                        </span>
                                        <h3 className="text-xs font-semibold text-slate-900 mt-0.5">
                                            {wh.name}
                                        </h3>
                                    </div>
                                    <WarehouseIcon className="h-4 w-4 text-slate-400 shrink-0" />
                                </div>
                                <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500">
                                    <Thermometer className="h-3 w-3 text-blue-600" />
                                    <span>{wh.temperatureRange}</span>
                                    <span>•</span>
                                    <span>{wh.humidityRange}</span>
                                </div>
                                <div className="mt-3 space-y-1">
                                    <div className="flex justify-between text-[11px] tabular-nums">
                                        <span className="text-slate-500">
                                            Bins: {wh.occupiedBins}/{wh.totalBins}
                                        </span>
                                        <span className="font-semibold text-slate-800">{occupancyPct}%</span>
                                    </div>
                                    <Progress value={occupancyPct} className="h-1.5" />
                                </div>
                                <p className="mt-2 text-[11px] text-slate-500 tabular-nums">
                                    Stock: {formatNumber(wh.currentStockKg)} kg
                                </p>
                            </Card>
                        );
                    })}
                </div>

                {/* Warehouse Stock Table */}
                <Card>
                    <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                            <CardTitle>Warehouse Stock by Lot &amp; Bin</CardTitle>
                            <CardDescription>
                                Click any warehouse card above to filter stock lots, or view all facilities
                            </CardDescription>
                        </div>
                        {selectedWh !== 'all' && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setSelectedWh('all')}
                            >
                                Show All Warehouses
                            </Button>
                        )}
                    </CardHeader>
                    <CardContent>
                        <DataTable
                            data={filteredLots}
                            columns={columns}
                            searchPlaceholder="Search lot, material, bin..."
                            renderMobileCard={(lot) => (
                                <Card className="p-3 space-y-1.5">
                                    <div className="flex items-start justify-between">
                                        <span className="font-mono text-xs font-semibold text-blue-700">
                                            {lot.lotNumber}
                                        </span>
                                        <StatusBadge status={lot.qaStatus} />
                                    </div>
                                    <p className="text-xs font-semibold text-slate-900">
                                        {lot.materialName}
                                    </p>
                                    <p className="text-[11px] text-slate-500">
                                        {lot.warehouseName} • Bin {lot.binLocation}
                                    </p>
                                    <div className="grid grid-cols-2 gap-1 text-[11px] tabular-nums pt-1">
                                        <span>Avail: {lot.availableQty} {lot.unit}</span>
                                        <span>Res: {lot.reservedQty} {lot.unit}</span>
                                    </div>
                                </Card>
                            )}
                        />
                    </CardContent>
                </Card>

                {/* Bin Transfer Modal */}
                <Dialog open={transferOpen} onOpenChange={setTransferOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Internal Warehouse Bin Transfer</DialogTitle>
                            <DialogDescription>
                                Relocate an inspected stock lot between GMP warehouse facilities.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleTransfer} className="space-y-3.5">
                            <div className="space-y-1.5">
                                <Label>Source Lot</Label>
                                <Select value={transferLotId} onValueChange={setTransferLotId}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {lots.map((l) => (
                                            <SelectItem key={l.id} value={l.id}>
                                                {l.lotNumber} — {l.materialCode} ({l.binLocation})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Destination Warehouse</Label>
                                <Select value={targetWhId} onValueChange={setTargetWhId}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {warehouses.map((w) => (
                                            <SelectItem key={w.id} value={w.id}>
                                                {w.code} — {w.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="wh-bin">Destination Bin Code</Label>
                                <Input
                                    id="wh-bin"
                                    value={targetBin}
                                    onChange={(e) => setTargetBin(e.target.value)}
                                    required
                                />
                            </div>
                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setTransferOpen(false)}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit">Execute Transfer</Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
