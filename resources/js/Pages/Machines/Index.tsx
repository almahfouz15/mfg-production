import * as React from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import { type LegacyColumnDef } from '@tanstack/react-table/legacy';
import { Cpu, Eye, Plus, Wrench } from 'lucide-react';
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
import type { Machine, ProductionSectionId } from '@/types';

const SECTION_MAP: Record<ProductionSectionId, string> = {
    dispensing: 'Dispensing',
    granulation: 'Granulation',
    blending: 'Blending',
    compression: 'Compression',
    coating: 'Coating',
    'sugar-preparation': 'Sugar Preparation',
};

interface Props {
    machines: Machine[];
    /** Next free short Machine ID per production section, e.g. compression => MCH-CMP-09. */
    suggestedIds: Record<string, string>;
}

export default function MachinesIndex({ machines, suggestedIds }: Props) {
    const [sectionFilter, setSectionFilter] = React.useState<string>('all');
    const [statusFilter, setStatusFilter] = React.useState<string>('all');

    const [formOpen, setFormOpen] = React.useState(false);

    const { data, setData, post, processing, reset, clearErrors, errors } = useForm({
        id: '',
        section: 'compression' as ProductionSectionId,
        name: '',
        capacity: '',
    });

    const suggestedId = suggestedIds[data.section] ?? 'MCH-CMP-01';

    const openCreate = () => {
        clearErrors();
        setData({
            id: suggestedIds['compression'] ?? 'MCH-CMP-01',
            section: 'compression',
            name: '',
            capacity: '',
        });
        setFormOpen(true);
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        post('/machines', {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setFormOpen(false);
            },
        });
    };

    const filteredMachines = React.useMemo(
        () =>
            machines.filter((m) => {
                if (sectionFilter !== 'all' && m.sectionId !== sectionFilter) return false;
                if (statusFilter !== 'all' && m.status !== statusFilter) return false;
                return true;
            }),
        [machines, sectionFilter, statusFilter]
    );

    const columns: LegacyColumnDef<Machine>[] = [
        {
            accessorKey: 'machineCode',
            header: 'Machine ID',
            cell: ({ row }) => (
                <Link
                    href={`/machines/${row.original.id}`}
                    onClick={(e) => e.stopPropagation()}
                    className="font-mono text-xs font-semibold text-blue-700 hover:underline"
                >
                    {row.original.machineCode}
                </Link>
            ),
        },
        {
            accessorKey: 'name',
            header: 'Machine Name',
            cell: ({ row }) => (
                <div>
                    <p className="font-medium text-slate-900">{row.original.name}</p>
                    <p className="text-[11px] text-slate-500">
                        {row.original.subType} • {row.original.capacityLabel}
                    </p>
                </div>
            ),
        },
        {
            accessorKey: 'sectionLabel',
            header: 'Section',
            cell: ({ row }) => (
                <Badge variant="outline" className="text-[11px]">
                    {row.original.sectionLabel}
                </Badge>
            ),
        },
        {
            accessorKey: 'status',
            header: 'Status',
            cell: ({ row }) => <StatusBadge status={row.original.status} />,
        },
        {
            id: 'qualified',
            header: 'Qualified Products',
            cell: ({ row }) => (
                <span className="text-xs font-medium text-slate-700 tabular-nums">
                    {row.original.qualifiedProductIds.length} SKUs
                </span>
            ),
        },
        {
            accessorKey: 'currentBatchCode',
            header: 'Current Batch',
            cell: ({ row }) =>
                row.original.currentBatchCode ? (
                    <div>
                        <span className="font-mono text-xs font-medium text-blue-700">
                            {row.original.currentBatchCode}
                        </span>
                        <p className="text-[10px] text-slate-500 truncate max-w-[140px]">
                            {row.original.currentProductName}
                        </p>
                    </div>
                ) : (
                    <span className="text-xs text-slate-400">—</span>
                ),
        },
        {
            accessorKey: 'nextAvailableAt',
            header: 'Availability',
            cell: ({ row }) => (
                <div>
                    <p className="text-xs font-medium text-slate-800">{row.original.nextAvailableAt}</p>
                    <p className="text-[10px] text-slate-500">{row.original.availabilityLabel}</p>
                </div>
            ),
        },
        {
            accessorKey: 'nextMaintenanceDate',
            header: 'Next PM',
            cell: ({ row }) => (
                <span className="text-xs text-slate-600 tabular-nums">
                    {row.original.nextMaintenanceDate}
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
                            href={`/machines/${row.original.id}`}
                            onClick={(e) => e.stopPropagation()}
                            title="View machine details"
                        >
                            <Eye className="h-3.5 w-3.5" />
                        </Link>
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <AppLayout
            title="Machine Management"
            breadcrumbs={[{ label: 'Assets' }, { label: 'Machine Management' }]}
        >
            <div className="space-y-5">
                <PageHeader
                    title="Manufacturing Equipment & Qualification Registry"
                    subtitle={`${machines.length} validated machines across 6 production sections with real-time operational state, qualified SKUs, and PM windows.`}
                    actions={
                        <Button size="sm" onClick={openCreate}>
                            <Plus className="h-4 w-4" />
                            Add Machine
                        </Button>
                    }
                />

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <KpiCard
                        label="Running"
                        value={machines.filter((m) => m.status === 'Running').length}
                        subtext="Active batch execution"
                        icon={<Cpu className="h-4 w-4" />}
                        accent="blue"
                    />
                    <KpiCard
                        label="Idle / Ready"
                        value={machines.filter((m) => m.status === 'Idle').length}
                        subtext="Available for scheduling"
                        accent="green"
                    />
                    <KpiCard
                        label="Maintenance"
                        value={machines.filter((m) => m.status === 'Maintenance').length}
                        subtext="Scheduled PM window"
                        icon={<Wrench className="h-4 w-4" />}
                        accent="amber"
                    />
                    <KpiCard
                        label="Breakdown"
                        value={machines.filter((m) => m.status === 'Breakdown').length}
                        subtext="Impacts scheduler capacity"
                        accent="red"
                    />
                </div>

                <Card className="p-4">
                    <DataTable
                        data={filteredMachines}
                        columns={columns}
                        searchPlaceholder="Search machine ID, name, type..."
                        onRowClick={(row) => router.visit(`/machines/${row.id}`)}
                        toolbarExtra={
                            <>
                                <Select value={sectionFilter} onValueChange={setSectionFilter}>
                                    <SelectTrigger className="h-9 w-[170px] text-xs">
                                        <SelectValue placeholder="All Sections" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Sections</SelectItem>
                                        {Object.entries(SECTION_MAP).map(([id, label]) => (
                                            <SelectItem key={id} value={id}>
                                                {label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger className="h-9 w-[150px] text-xs">
                                        <SelectValue placeholder="All Statuses" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Statuses</SelectItem>
                                        <SelectItem value="Running">Running</SelectItem>
                                        <SelectItem value="Idle">Idle</SelectItem>
                                        <SelectItem value="Maintenance">Maintenance</SelectItem>
                                        <SelectItem value="Breakdown">Breakdown</SelectItem>
                                    </SelectContent>
                                </Select>
                            </>
                        }
                        renderMobileCard={(m) => (
                            <Card className="p-3 space-y-2">
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <p className="font-mono text-xs font-semibold text-blue-700">
                                            {m.machineCode}
                                        </p>
                                        <p className="text-sm font-semibold text-slate-900">{m.name}</p>
                                    </div>
                                    <StatusBadge status={m.status} />
                                </div>
                                <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-600">
                                    <span>{m.sectionLabel}</span>
                                    <span>Next Avail: {m.nextAvailableAt}</span>
                                </div>
                            </Card>
                        )}
                    />
                </Card>

                {/* Add Machine Modal */}
                <Dialog open={formOpen} onOpenChange={setFormOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add Manufacturing Machine</DialogTitle>
                            <DialogDescription>
                                Register a new machine in a production section. Machine IDs are unique per section — the
                                same ID may be used in two different sections.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSave} className="space-y-3.5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label htmlFor="m-code">Machine ID</Label>
                                    <Input
                                        id="m-code"
                                        value={data.id}
                                        onChange={(e) => setData('id', e.target.value.toUpperCase())}
                                        placeholder={suggestedId}
                                        required
                                    />
                                    {errors.id ? (
                                        <p className="text-[11px] font-medium text-red-600">{errors.id}</p>
                                    ) : (
                                        <p className="text-[11px] text-slate-500">
                                            Next free ID for {SECTION_MAP[data.section]}: {suggestedId}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Production Section</Label>
                                    <Select
                                        value={data.section}
                                        onValueChange={(v: ProductionSectionId) => {
                                            setData('section', v);
                                            setData('id', suggestedIds[v] ?? '');
                                        }}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {Object.entries(SECTION_MAP).map(([id, label]) => (
                                                <SelectItem key={id} value={id}>
                                                    {label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.section && (
                                        <p className="text-[11px] font-medium text-red-600">{errors.section}</p>
                                    )}
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="m-name">Machine Name</Label>
                                <Input
                                    id="m-name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="e.g. Korsch XM12 Small-Batch 09"
                                    required
                                />
                                {errors.name && (
                                    <p className="text-[11px] font-medium text-red-600">{errors.name}</p>
                                )}
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="m-cap">
                                    Rated Capacity <span className="font-normal text-slate-400">(optional)</span>
                                </Label>
                                <Input
                                    id="m-cap"
                                    value={data.capacity}
                                    onChange={(e) => setData('capacity', e.target.value)}
                                    placeholder="e.g. 95,000 tab/hr"
                                />
                                {errors.capacity && (
                                    <p className="text-[11px] font-medium text-red-600">{errors.capacity}</p>
                                )}
                            </div>
                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setFormOpen(false)}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={processing}>
                                    Add Machine
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
