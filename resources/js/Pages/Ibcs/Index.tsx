import * as React from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import { type LegacyColumnDef } from '@tanstack/react-table/legacy';
import { Box, ChevronDown, ChevronUp, Clock, Eye, Filter, Plus, Search, Sparkles, Timer, Trash2, X } from 'lucide-react';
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
import type { IbcRecord, IbcSize, IbcStatus } from '@/types';

const IBC_SIZES: IbcSize[] = ['50L', '100L', '150L', '300L', '500L', '1000L', '1500L'];
const IBC_STATUSES: IbcStatus[] = ['Available', 'Reserved', 'In Use', 'Cleaning'];

interface IbcFilters {
    query: string;
    size: string;
    status: string;
    location: string;
    assignment: 'all' | 'assigned' | 'unassigned';
}

const EMPTY_FILTERS: IbcFilters = {
    query: '',
    size: 'all',
    status: 'all',
    location: '',
    assignment: 'all',
};

interface Props {
    ibcs: IbcRecord[];
    /** Next free ID per capacity — IDs restart inside each size. */
    suggestedIds: Record<string, string>;
}

export default function IbcsIndex({ ibcs, suggestedIds }: Props) {
    const [filters, setFilters] = React.useState<IbcFilters>(EMPTY_FILTERS);
    const [filtersOpen, setFiltersOpen] = React.useState(false);

    const setFilter = <K extends keyof IbcFilters>(key: K, value: IbcFilters[K]) =>
        setFilters((prev) => ({ ...prev, [key]: value }));

    const [registerOpen, setRegisterOpen] = React.useState(false);
    const { data, setData, post, processing, reset, errors } = useForm({
        id: '',
        size: '500L' as IbcSize,
    });

    const suggestedId = suggestedIds[data.size] ?? 'IBC-001';
    // Auto-generated from the capacity: 1000L → "SS 1000 IBC"
    const autoName = `SS ${data.size.replace('L', '')} IBC`;

    const stats = React.useMemo(
        () => ({
            total: ibcs.length,
            available: ibcs.filter((i) => i.status === 'Available').length,
            inUse: ibcs.filter((i) => i.status === 'In Use' || i.status === 'Reserved').length,
            cleaning: ibcs.filter((i) => i.status === 'Cleaning').length,
        }),
        [ibcs]
    );

    const filteredIbcs = React.useMemo(() => {
        const q = filters.query.trim().toLowerCase();
        const loc = filters.location.trim().toLowerCase();

        return ibcs.filter((i) => {
            if (filters.size !== 'all' && i.size !== filters.size) return false;
            if (filters.status !== 'all' && i.status !== filters.status) return false;
            if (filters.assignment === 'assigned' && !i.assignedBatchCode) return false;
            if (filters.assignment === 'unassigned' && i.assignedBatchCode) return false;
            if (loc && !i.currentLocation.toLowerCase().includes(loc)) return false;
            if (q) {
                const haystack = [
                    i.ibcCode,
                    i.name,
                    i.currentLocation,
                    i.compatibilityGroup,
                    i.assignedBatchCode ?? '',
                    i.assignedProductName ?? '',
                ]
                    .join(' ')
                    .toLowerCase();
                if (!haystack.includes(q)) return false;
            }
            return true;
        });
    }, [ibcs, filters]);

    const activeFilterCount = React.useMemo(() => {
        let count = 0;
        if (filters.query.trim()) count++;
        if (filters.size !== 'all') count++;
        if (filters.status !== 'all') count++;
        if (filters.location.trim()) count++;
        if (filters.assignment !== 'all') count++;
        return count;
    }, [filters]);

    const activeChips = React.useMemo(() => {
        const chips: Array<{ label: string; clear: () => void }> = [];
        if (filters.query.trim()) chips.push({ label: `Search: ${filters.query.trim()}`, clear: () => setFilter('query', '') });
        if (filters.size !== 'all') chips.push({ label: `Size: ${filters.size}`, clear: () => setFilter('size', 'all') });
        if (filters.status !== 'all') chips.push({ label: `Status: ${filters.status}`, clear: () => setFilter('status', 'all') });
        if (filters.location.trim()) chips.push({ label: `Location: ${filters.location.trim()}`, clear: () => setFilter('location', '') });
        if (filters.assignment !== 'all') chips.push({ label: filters.assignment === 'assigned' ? 'Assigned to batch' : 'Unassigned', clear: () => setFilter('assignment', 'all') });
        return chips;
    }, [filters]);

    const handleRegisterIbc = (e: React.FormEvent) => {
        e.preventDefault();
        post('/ibcs', {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setRegisterOpen(false);
            },
        });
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
                <div>
                    <Badge variant="outline" className="font-mono text-[11px]">
                        {row.original.size}
                    </Badge>
                    <p className="mt-0.5 text-[10px] text-slate-500">{row.original.name}</p>
                </div>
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
                <div className="flex items-center justify-end gap-1">
                    <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
                        <Link
                            href={`/ibcs/${row.original.id}`}
                            onClick={(e) => e.stopPropagation()}
                            title="View IBC details"
                        >
                            <Eye className="h-3.5 w-3.5" />
                        </Link>
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-red-500 hover:bg-red-50 hover:text-red-700"
                        title="Remove IBC from fleet"
                        onClick={(e) => {
                            e.stopPropagation();
                            if (window.confirm(`Remove ${row.original.ibcCode} from the fleet?`)) {
                                router.delete(`/ibcs/${row.original.id}`, {
                                    preserveScroll: true,
                                });
                            }
                        }}
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                </div>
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
                    subtitle={`Track ${ibcs.length} GMP stainless-steel IBCs (50L–1500L). Assigned Granulation → Blending → Compression, followed by mandatory 90-minute cleaning.`}
                    ruleBadge={
                        <Badge variant="warning" className="text-[11px]">
                            <Clock className="h-3 w-3" />
                            Post-Compression Cleaning: 90 min
                        </Badge>
                    }
                    actions={
                        <Button
                            size="sm"
                            onClick={() => {
                                setData('id', suggestedIds['500L'] ?? 'IBC-001');
                                setRegisterOpen(true);
                            }}
                        >
                            <Plus className="h-4 w-4" />
                            Register IBC
                        </Button>
                    }
                />

                {/* 4 KPI Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <KpiCard label="Total IBCs" value={stats.total} icon={<Box className="h-4 w-4" />} accent="slate" />
                    <KpiCard label="Available" value={stats.available} subtext="Released to Staging" accent="green" />
                    <KpiCard label="Reserved / In Use" value={stats.inUse} subtext="Gran → Comp Loop" accent="blue" />
                    <KpiCard label="Cleaning (90m)" value={stats.cleaning} subtext="Post-Compression CIP" icon={<Sparkles className="h-4 w-4" />} accent="amber" />
                </div>

                {/* Advanced Search */}
                <Card className="p-3.5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <div className="relative w-full sm:w-72">
                                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                                <Input
                                    value={filters.query}
                                    onChange={(e) => setFilter('query', e.target.value)}
                                    placeholder="Search IBC code, name, batch, location…"
                                    className="pl-8 h-9 text-xs sm:text-sm"
                                />
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-9 px-3 text-xs gap-1.5"
                                onClick={() => setFiltersOpen((o) => !o)}
                            >
                                <Filter className="h-3.5 w-3.5" />
                                Filters
                                {activeFilterCount > 0 && (
                                    <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-semibold text-white tabular-nums">
                                        {activeFilterCount}
                                    </span>
                                )}
                                {filtersOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                            </Button>
                        </div>
                        <span className="text-xs text-slate-500 tabular-nums">
                            Showing {filteredIbcs.length} of {ibcs.length} IBCs
                        </span>
                    </div>

                    {activeChips.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                            {activeChips.map((chip) => (
                                <span
                                    key={chip.label}
                                    className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-800"
                                >
                                    {chip.label}
                                    <button
                                        type="button"
                                        onClick={chip.clear}
                                        className="rounded-full p-0.5 hover:bg-blue-100 cursor-pointer"
                                        aria-label={`Clear ${chip.label}`}
                                    >
                                        <X className="h-3 w-3" />
                                    </button>
                                </span>
                            ))}
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 px-2 text-[11px] text-slate-500 hover:text-slate-700"
                                onClick={() => setFilters(EMPTY_FILTERS)}
                            >
                                Clear all
                            </Button>
                        </div>
                    )}

                    {filtersOpen && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 border-t border-slate-100 pt-3">
                            <div className="space-y-1.5">
                                <Label className="text-[11px]">Size</Label>
                                <Select value={filters.size} onValueChange={(v) => setFilter('size', v)}>
                                    <SelectTrigger className="h-9 text-xs">
                                        <SelectValue placeholder="All Sizes" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Sizes</SelectItem>
                                        {IBC_SIZES.map((sz) => (
                                            <SelectItem key={sz} value={sz}>
                                                {sz}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-[11px]">Status</Label>
                                <Select value={filters.status} onValueChange={(v) => setFilter('status', v)}>
                                    <SelectTrigger className="h-9 text-xs">
                                        <SelectValue placeholder="All Statuses" />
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
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-[11px]">Location</Label>
                                <Input
                                    value={filters.location}
                                    onChange={(e) => setFilter('location', e.target.value)}
                                    placeholder="e.g. Wash Bay, Staging Rack…"
                                    className="h-9 text-xs"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-[11px]">Batch Assignment</Label>
                                <Select value={filters.assignment} onValueChange={(v) => setFilter('assignment', v as IbcFilters['assignment'])}>
                                    <SelectTrigger className="h-9 text-xs">
                                        <SelectValue placeholder="All" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All</SelectItem>
                                        <SelectItem value="assigned">Assigned to batch</SelectItem>
                                        <SelectItem value="unassigned">Unassigned</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    )}
                </Card>

                {/* Size Breakdown Strip */}
                <Card className="p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-700">
                            Fleet Capacity Distribution (Filter by Size):
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                            <Button
                                variant={filters.size === 'all' ? 'default' : 'outline'}
                                size="sm"
                                className="h-7 px-2.5 text-xs"
                                onClick={() => setFilter('size', 'all')}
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
                                        variant={filters.size === sz ? 'default' : 'outline'}
                                        size="sm"
                                        className="h-7 px-2.5 text-xs tabular-nums"
                                        onClick={() => setFilter('size', sz)}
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
                        hideSearch
                        onRowClick={(row) => router.visit(`/ibcs/${row.id}`)}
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
                                <Label htmlFor="ibc-id">ID</Label>
                                <Input
                                    id="ibc-id"
                                    value={data.id}
                                    onChange={(e) => setData('id', e.target.value.toUpperCase())}
                                    placeholder={suggestedId}
                                    required
                                />
                                {errors.id ? (
                                    <p className="text-[11px] font-medium text-red-600">{errors.id}</p>
                                ) : (
                                    <p className="text-[11px] text-slate-500">
                                        Next free ID for {data.size}: {suggestedId}. The same ID may already exist at
                                        another capacity — e.g. IBC-010-50L and IBC-010-500L are two containers.
                                    </p>
                                )}
                            </div>
                            <div className="space-y-1.5">
                                <Label>IBC Capacity</Label>
                                <Select
                                    value={data.size}
                                    onValueChange={(v: IbcSize) => {
                                        setData('size', v);
                                        setData('id', suggestedIds[v] ?? 'IBC-001');
                                    }}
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
                                <Label htmlFor="ibc-name">IBC Name</Label>
                                <Input
                                    id="ibc-name"
                                    value={autoName}
                                    readOnly
                                    disabled
                                    className="bg-slate-50 text-slate-600"
                                />
                                <p className="text-[11px] text-slate-500">
                                    Generated automatically from the IBC Capacity.
                                </p>
                            </div>
                            <div className="rounded-md border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800">
                                Policy Note: All IBCs enforce <strong>90 minutes</strong> post-compression CIP cleaning before returning to the available pool.
                            </div>
                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setRegisterOpen(false)}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Registering…' : 'Register IBC'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
