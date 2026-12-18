import * as React from 'react';
import { Link, router } from '@inertiajs/react';
import { type LegacyColumnDef } from '@tanstack/react-table/legacy';
import { Cpu, Edit3, Eye, Plus, Wrench } from 'lucide-react';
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
import type { Machine, MachineStatus, ProductionSectionId } from '@/types';

const SECTION_MAP: Record<ProductionSectionId, string> = {
    dispensing: 'Dispensing',
    granulation: 'Granulation',
    blending: 'Blending',
    compression: 'Compression',
    coating: 'Coating',
    'sugar-preparation': 'Sugar Preparation',
};

export default function MachinesIndex() {
    const [machines, setMachines] = React.useState<Machine[]>(() => erpService.getMachines());
    const [sectionFilter, setSectionFilter] = React.useState<string>('all');
    const [statusFilter, setStatusFilter] = React.useState<string>('all');

    const [formOpen, setFormOpen] = React.useState(false);
    const [editingMachine, setEditingMachine] = React.useState<Machine | null>(null);

    const [machineCode, setMachineCode] = React.useState('');
    const [name, setName] = React.useState('');
    const [sectionId, setSectionId] = React.useState<ProductionSectionId>('compression');
    const [subType, setSubType] = React.useState('');
    const [status, setStatus] = React.useState<MachineStatus>('Idle');
    const [capacityLabel, setCapacityLabel] = React.useState('');
    const [nextMaint, setNextMaint] = React.useState('2026-12-28');

    const openCreate = () => {
        setEditingMachine(null);
        setMachineCode(`MCH-NEW-${machines.length + 1}`);
        setName('');
        setSectionId('compression');
        setSubType('Rotary Tablet Press');
        setStatus('Idle');
        setCapacityLabel('250,000 tab/hr');
        setNextMaint('2026-12-28');
        setFormOpen(true);
    };

    const openEdit = (m: Machine, e: React.MouseEvent) => {
        e.stopPropagation();
        setEditingMachine(m);
        setMachineCode(m.machineCode);
        setName(m.name);
        setSectionId(m.sectionId);
        setSubType(m.subType);
        setStatus(m.status);
        setCapacityLabel(m.capacityLabel);
        setNextMaint(m.nextMaintenanceDate);
        setFormOpen(true);
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;

        if (editingMachine) {
            setMachines((prev) =>
                prev.map((m) =>
                    m.id === editingMachine.id
                        ? {
                              ...m,
                              machineCode,
                              name,
                              sectionId,
                              sectionLabel: SECTION_MAP[sectionId],
                              subType,
                              status,
                              capacityLabel,
                              nextMaintenanceDate: nextMaint,
                              availabilityLabel:
                                  status === 'Idle'
                                      ? 'Available Immediately'
                                      : status === 'Running'
                                        ? 'Occupied (Current Run)'
                                        : status === 'Maintenance'
                                          ? 'Scheduled PM Window'
                                          : 'Breakdown — Repair Active',
                          }
                        : m
                )
            );
        } else {
            const newId = `MCH-${machines.length + 1}`;
            const created: Machine = {
                ...machines[0],
                id: newId,
                machineCode,
                name,
                sectionId,
                sectionLabel: SECTION_MAP[sectionId],
                subType,
                status,
                capacityLabel,
                nextMaintenanceDate: nextMaint,
                currentBatchCode: null,
                currentBatchId: null,
                currentProductName: null,
                availabilityLabel: status === 'Idle' ? 'Available Immediately' : status,
                nextAvailableAt: status === 'Idle' ? 'Now' : 'Pending',
                utilizationPct: status === 'Idle' ? 0 : 80,
            };
            setMachines((prev) => [created, ...prev]);
        }
        setFormOpen(false);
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
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={(e) => openEdit(row.original, e)}
                        title="Edit machine"
                    >
                        <Edit3 className="h-3.5 w-3.5" />
                    </Button>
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
                    subtitle="38 validated machines across 6 production sections with real-time operational state, qualified SKUs, and PM windows."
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

                {/* Add / Edit Machine Modal */}
                <Dialog open={formOpen} onOpenChange={setFormOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>
                                {editingMachine ? `Edit Machine — ${editingMachine.machineCode}` : 'Add Manufacturing Machine'}
                            </DialogTitle>
                            <DialogDescription>
                                Update equipment status, section assignment, and maintenance schedule.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSave} className="space-y-3.5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label htmlFor="m-code">Machine ID</Label>
                                    <Input
                                        id="m-code"
                                        value={machineCode}
                                        onChange={(e) => setMachineCode(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Production Section</Label>
                                    <Select
                                        value={sectionId}
                                        onValueChange={(v: ProductionSectionId) => setSectionId(v)}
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
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="m-name">Machine Name</Label>
                                <Input
                                    id="m-name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label htmlFor="m-sub">Equipment Sub-Type</Label>
                                    <Input
                                        id="m-sub"
                                        value={subType}
                                        onChange={(e) => setSubType(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Current Status</Label>
                                    <Select
                                        value={status}
                                        onValueChange={(v: MachineStatus) => setStatus(v)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Running">Running</SelectItem>
                                            <SelectItem value="Idle">Idle</SelectItem>
                                            <SelectItem value="Maintenance">Maintenance</SelectItem>
                                            <SelectItem value="Breakdown">Breakdown</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="m-cap">Rated Capacity</Label>
                                    <Input
                                        id="m-cap"
                                        value={capacityLabel}
                                        onChange={(e) => setCapacityLabel(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="m-pm">Next Maintenance Date</Label>
                                    <Input
                                        id="m-pm"
                                        type="date"
                                        value={nextMaint}
                                        onChange={(e) => setNextMaint(e.target.value)}
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setFormOpen(false)}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit">
                                    {editingMachine ? 'Save Machine' : 'Add Machine'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
