import * as React from 'react';
import { Link, router } from '@inertiajs/react';
import { type LegacyColumnDef } from '@tanstack/react-table/legacy';
import { Box, Clock, Eye, Plus, Sparkles, Timer } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { DataTable } from '@/Components/shared/DataTable';
import { KpiCard } from '@/Components/shared/KpiCard';
import { PageHeader } from '@/Components/shared/PageHeader';
import { StatusBadge } from '@/Components/shared/StatusBadge';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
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
import { erpService } from '@/services/erpService';
import type { IbcRecord, IbcSize, IbcStatus } from '@/types';

const IBC_SIZES: IbcSize[] = ['50L', '100L', '150L', '300L', '500L', '1000L', '1500L'];
const IBC_STATUSES: IbcStatus[] = [
    'Available',
    'Reserved',
    'In Use',
    'Cleaning',
    'Under Inspection',
    'Maintenance',
];

export default function IbcsIndex() {
    const [ibcs, setIbcs] = React.useState<IbcRecord[]>(() => erpService.getIbcs());
    const [sizeFilter, setSizeFilter] = React.useState<string>('all');
    const [statusFilter, setStatusFilter] = React.useState<string>('all');

    const [registerOpen, setRegisterOpen] = React.useState(false);
    const [newSize, setNewSize] = React.useState<IbcSize>('500L');
    const [newLocation, setNewLocation] = React.useState('IBC Clean Staging Rack 01');
    const [newCompat, setNewCompat] = React.useState('Standard Solid Oral (SS-316L)');

    const stats = React.useMemo(
        () => ({
            total: ibcs.length,
            available: ibcs.filter((i) => i.status === 'Available').length,
            inUse: ibcs.filter((i) => i.status === 'In Use' || i.status === 'Reserved').length,
            cleaning: ibcs.filter((i) => i.status === 'Cleaning').length,
            inspection: ibcs.filter((i) => i.status === 'Under Inspection').length,
            maintenance: ibcs.filter((i) => i.status === 'Maintenance').length,
        }),
        [ibcs]
    );

    const filteredIbcs = React.useMemo(
        () =>
            ibcs.filter((i) => {
                if (sizeFilter !== 'all' && i.size !== sizeFilter) return false;
                if (statusFilter !== 'all' && i.status !== statusFilter) return false;
                return true;
            }),
        [ibcs, sizeFilter, statusFilter]
    );

    const handleRegisterIbc = (e: React.FormEvent) => {
        e.preventDefault();
        const nextNum = ibcs.length + 1;
        const id = `IBC-${String(nextNum).padStart(3, '0')}`;
        const created: IbcRecord = {
            ...ibcs[0],
            id,
            ibcCode: `${id}-${newSize}`,
            size: newSize,
            status: 'Available',
            currentLocation: newLocation,
            currentSection: 'IBC Staging',
            assignedBatchId: null,
            assignedBatchCode: null,
            assignedProductName: null,
            compatibilityGroup: newCompat,
            lastCleaningAt: '2026-12-18 16:00',
            cleaningDurationMinutes: 90,
            cleaningRemainingMinutes: undefined,
            nextAvailableTime: 'Ready Now',
        };
        setIbcs((prev) => [created, ...prev]);
        setRegisterOpen(false);
    };

    const columns: LegacyColumnDef<IbcRecord>[] = [
        {
            accessorKey: 'ibcCode',
            header: 'IBC ID',
            cell: ({ row }) => (
                <Link
                    href={`/ibcs/${row.original.id}`}
                    onClick={(e) => e.stopPropagation()}
                    className="font-mono text-xs font-semibold text-blue-700 hover:underline"
                >
                    {row.original.ibcCode}
                </Link>
            ),
        },
        {
            accessorKey: 'size',
            header: 'Size',
            cell: ({ row }) => (
                <Badge variant="outline" className="font-mono text-[11px]">
                    {row.original.size}
                </Badge>
            ),
        },
        {
            accessorKey: 'status',
            header: 'Current Status',
            cell: ({ row }) => (
                <div className="space-y-0.5">
                    <StatusBadge status={row.original.status} />
                    {row.original.status === 'Cleaning' && (
                        <p className="text-[10px] font-medium text-amber-700 flex items-center gap-1">
                            <Timer className="h-3 w-3" />
                            {row.original.cleaningRemainingMinutes}m left of 90m CIP
                        </p>
                    )}
                </div>
            ),
        },
        {
            accessorKey: 'currentLocation',
            header: 'Current Location',
            cell: ({ row }) => (
                <span className="text-xs text-slate-700">{row.original.currentLocation}</span>
            ),
        },
        {
            accessorKey: 'assignedBatchCode',
            header: 'Assigned Batch',
            cell: ({ row }) =>
                row.original.assignedBatchCode ? (
                    <div>
                        <Link
                            href={`/batches/${row.original.assignedBatchCode}`}
                            onClick={(e) => e.stopPropagation()}
                            className="font-mono text-xs font-medium text-blue-700 hover:underline"
                        >
                            {row.original.assignedBatchCode}
                        </Link>
                        <p className="text-[10px] text-slate-500 truncate max-w-[140px]">
                            {row.original.assignedProductName}
                        </p>
                    </div>
                ) : (
                    <span className="text-xs text-slate-400">Unassigned</span>
                ),
        },
        {
            accessorKey: 'compatibilityGroup',
            header: 'Compatibility',
            cell: ({ row }) => (
                <span className="text-xs text-slate-600">{row.original.compatibilityGroup}</span>
            ),
        },
        {
            accessorKey: 'lastCleaningAt',
            header: 'Last Cleaning',
            cell: ({ row }) => (
                <span className="text-xs text-slate-600 tabular-nums">
                    {row.original.lastCleaningAt}
                </span>
            ),
        },
        {
            accessorKey: 'nextAvailableTime',
            header: 'Next Available Time',
            cell: ({ row }) => (
                <span
                    className={`text-xs font-medium ${
                        row.original.status === 'Available' ? 'text-emerald-700' : 'text-slate-700'
                    }`}
                >
                    {row.original.nextAvailableTime}
                </span>
            ),
        },
        {
            id: 'actions',
            header: '',
            enableSorting: false,
            cell: ({ row }) => (
                <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
                    <Link
                        href={`/ibcs/${row.original.id}`}
                        onClick={(e) => e.stopPropagation()}
                        title="View IBC details"
                    >
                        <Eye className="h-3.5 w-3.5" />
                    </Link>
                </Button>
            ),
        },
    ];

    return (
        <AppLayout
            title="IBC Management"
            breadcrumbs={[{ label: 'Assets' }, { label: 'IBC Management' }]}
        >
            <div className="space-y-5">
                <PageHeader
                    title="Intermediate Bulk Container (IBC) Fleet"
                    subtitle="Track 120 GMP stainless-steel IBCs (50L–1500L). Assigned Granulation → Blending → Compression, followed by mandatory 90-minute cleaning."
                    ruleBadge={
                        <Badge variant="warning" className="text-[11px]">
                            <Clock className="h-3 w-3" />
                            Post-Compression Cleaning: 90 min
                        </Badge>
                    }
                    actions={
                        <Button size="sm" onClick={() => setRegisterOpen(true)}>
                            <Plus className="h-4 w-4" />
                            Register IBC
                        </Button>
                    }
                />

                {/* 6 KPI Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    <KpiCard label="Total IBCs" value={stats.total} icon={<Box className="h-4 w-4" />} accent="slate" />
                    <KpiCard label="Available" value={stats.available} subtext="QA Swab Released" accent="green" />
                    <KpiCard label="Reserved / In Use" value={stats.inUse} subtext="Gran → Comp Loop" accent="blue" />
                    <KpiCard label="Cleaning (90m)" value={stats.cleaning} subtext="Post-Compression CIP" icon={<Sparkles className="h-4 w-4" />} accent="amber" />
                    <KpiCard label="Under Inspection" value={stats.inspection} subtext="Pending QA Swab" accent="indigo" />
                    <KpiCard label="Maintenance" value={stats.maintenance} subtext="Valve / Seal Check" accent="red" />
                </div>

                {/* Size Breakdown Strip */}
                <Card className="p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-700">
                            Fleet Capacity Distribution (Filter by Size):
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                            <Button
                                variant={sizeFilter === 'all' ? 'default' : 'outline'}
                                size="sm"
                                className="h-7 px-2.5 text-xs"
                                onClick={() => setSizeFilter('all')}
                            >
                                All ({ibcs.length})
                            </Button>
                            {IBC_SIZES.map((sz) => {
                                const count = ibcs.filter((i) => i.size === sz).length;
                                const avail = ibcs.filter(
                                    (i) => i.size === sz && i.status === 'Available'
                                ).length;
                                return (
                                    <Button
                                        key={sz}
                                        variant={sizeFilter === sz ? 'default' : 'outline'}
                                        size="sm"
                                        className="h-7 px-2.5 text-xs tabular-nums"
                                        onClick={() => setSizeFilter(sz)}
                                    >
                                        {sz} ({avail}/{count})
                                    </Button>
                                );
                            })}
                        </div>
                    </div>
                </Card>

                <Card className="p-4">
                    <DataTable
                        data={filteredIbcs}
                        columns={columns}
                        searchPlaceholder="Search IBC code, location, batch..."
                        onRowClick={(row) => router.visit(`/ibcs/${row.id}`)}
                        toolbarExtra={
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger className="h-9 w-[170px] text-xs">
                                    <SelectValue placeholder="Filter Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Statuses</SelectItem>
                                    {IBC_STATUSES.map((st) => (
                                        <SelectItem key={st} value={st}>
                                            {st}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        }
                        renderMobileCard={(ibc) => (
                            <Card className="p-3 space-y-2">
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <p className="font-mono text-xs font-semibold text-blue-700">
                                            {ibc.ibcCode}
                                        </p>
                                        <p className="text-xs text-slate-600">{ibc.currentLocation}</p>
                                    </div>
                                    <StatusBadge status={ibc.status} />
                                </div>
                                <div className="flex flex-wrap justify-between gap-2 text-[11px] text-slate-500">
                                    <span>Batch: {ibc.assignedBatchCode ?? 'Unassigned'}</span>
                                    <span>Next: {ibc.nextAvailableTime}</span>
                                </div>
                            </Card>
                        )}
                    />
                </Card>

                {/* Register IBC Modal */}
                <Dialog open={registerOpen} onOpenChange={setRegisterOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Register New IBC Container</DialogTitle>
                            <DialogDescription>
                                Add a validated GMP stainless-steel IBC (50L–1500L). Standard post-compression cleaning duration is fixed at 90 minutes.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleRegisterIbc} className="space-y-4">
                            <div className="space-y-1.5">
                                <Label>IBC Capacity Size</Label>
                                <Select
                                    value={newSize}
                                    onValueChange={(v: IbcSize) => setNewSize(v)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {IBC_SIZES.map((s) => (
                                            <SelectItem key={s} value={s}>
                                                {s}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="ibc-loc">Initial Staging Location</Label>
                                <Input
                                    id="ibc-loc"
                                    value={newLocation}
                                    onChange={(e) => setNewLocation(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="ibc-compat">Compatibility Group</Label>
                                <Input
                                    id="ibc-compat"
                                    value={newCompat}
                                    onChange={(e) => setNewCompat(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="rounded-md border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800">
                                Policy Note: All IBCs enforce <strong>90 minutes</strong> post-compression CIP cleaning before QA swab inspection and release.
                            </div>
                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setRegisterOpen(false)}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit">Register IBC</Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
