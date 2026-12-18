import * as React from 'react';
import { Link, router } from '@inertiajs/react';
import { type LegacyColumnDef } from '@tanstack/react-table/legacy';
import {
    AlertTriangle,
    CheckCircle2,
    Clock,
    Eye,
    Flame,
    Package,
    PlayCircle,
    Plus,
    Sliders,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { DataTable } from '@/Components/shared/DataTable';
import { PageHeader } from '@/Components/shared/PageHeader';
import { StatusBadge } from '@/Components/shared/StatusBadge';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import { Checkbox } from '@/Components/ui/checkbox';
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
import type { Batch, PriorityLevel } from '@/types';
import { formatNumber } from '@/lib/utils';

type QuickView = 'all' | 'urgent' | 'delayed' | 'running' | 'pending' | 'completed';

export default function BatchesIndex() {
    const [batches, setBatches] = React.useState<Batch[]>(() => erpService.getBatches());
    const products = React.useMemo(() => erpService.getProducts(), []);

    const [quickView, setQuickView] = React.useState<QuickView>('all');
    const [sectionFilter, setSectionFilter] = React.useState<string>('all');
    const [readinessFilter, setReadinessFilter] = React.useState<string>('all');
    const [selectedIds, setSelectedIds] = React.useState<string[]>([]);

    // Create batch dialog state
    const [createOpen, setCreateOpen] = React.useState(false);
    const [newProductId, setNewProductId] = React.useState(products[0]?.id ?? 'PRD-001');
    const [newPriority, setNewPriority] = React.useState<PriorityLevel>('Normal');
    const [newDeadline, setNewDeadline] = React.useState('2026-12-24 18:00');
    const [newQtyKg, setNewQtyKg] = React.useState(String(products[0]?.batchSizeKg ?? 650));

    const selectedProduct = React.useMemo(
        () => products.find((p) => p.id === newProductId) ?? products[0],
        [products, newProductId]
    );

    const counts = React.useMemo(
        () => ({
            all: batches.length,
            urgent: batches.filter((b) => b.priority === 'Urgent' && b.status !== 'Completed').length,
            delayed: batches.filter((b) => b.status === 'Delayed').length,
            running: batches.filter((b) => b.status === 'In Progress').length,
            pending: batches.filter((b) => b.status === 'Pending' || b.status === 'On Hold').length,
            completed: batches.filter((b) => b.status === 'Completed').length,
        }),
        [batches]
    );

    const filteredBatches = React.useMemo(() => {
        return batches.filter((b) => {
            if (quickView === 'urgent' && !(b.priority === 'Urgent' && b.status !== 'Completed'))
                return false;
            if (quickView === 'delayed' && b.status !== 'Delayed') return false;
            if (quickView === 'running' && b.status !== 'In Progress') return false;
            if (quickView === 'pending' && b.status !== 'Pending' && b.status !== 'On Hold')
                return false;
            if (quickView === 'completed' && b.status !== 'Completed') return false;

            if (sectionFilter !== 'all' && b.currentSectionId !== sectionFilter) return false;
            if (readinessFilter !== 'all' && b.materialReadiness !== readinessFilter) return false;
            return true;
        });
    }, [batches, quickView, sectionFilter, readinessFilter]);

    const toggleSelect = (id: string) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const markSelectedUrgent = () => {
        if (selectedIds.length === 0) return;
        setBatches((prev) =>
            prev.map((b) =>
                selectedIds.includes(b.id) ? { ...b, priority: 'Urgent' } : b
            )
        );
        setSelectedIds([]);
    };

    const handleCreateBatch = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedProduct) return;
        const seq = batches.length + 1;
        const code = `B-2026-${String(seq).padStart(4, '0')}`;
        const firstStep = selectedProduct.routing[0];

        const created: Batch = {
            ...batches[0],
            id: code,
            batchCode: code,
            productId: selectedProduct.id,
            productCode: selectedProduct.code,
            productName: selectedProduct.name,
            productType: selectedProduct.productType,
            priority: newPriority,
            status: 'Pending',
            currentStage: firstStep?.stageName ?? 'Dispensing',
            currentSectionId: firstStep?.sectionId ?? 'dispensing',
            quantityKg: Number(newQtyKg) || selectedProduct.batchSizeKg,
            quantityUnits: selectedProduct.batchSizeUnits,
            unitLabel: selectedProduct.unitLabel,
            completedUnits: 0,
            progressPct: 0,
            deliveryDeadline: newDeadline,
            materialReadiness: selectedProduct.requiresSugarPreparation
                ? 'Sugar QA Pending'
                : 'Ready',
            assignedMachineId: null,
            assignedMachineName: null,
            assignedIbcId: null,
            assignedIbcCode: null,
            requiredIbcSize: selectedProduct.requiredIbcSize,
            delayReason: undefined,
            delayMinutes: undefined,
            stages: selectedProduct.routing.map((r) => ({
                stepOrder: r.stepOrder,
                stageName: r.stageName,
                sectionId: r.sectionId,
                status: 'Pending',
                assignedMachineId: null,
                assignedMachineName: null,
                requiresIbc: r.requiresIbc,
                assignedIbcCode: null,
                plannedStart: '2026-12-19 06:00',
                plannedEnd: '2026-12-19 10:00',
                progressPct: 0,
            })),
        };
        setBatches((prev) => [created, ...prev]);
        setCreateOpen(false);
    };

    const columns: LegacyColumnDef<Batch>[] = [
        {
            id: 'select',
            header: '',
            enableSorting: false,
            cell: ({ row }) => (
                <div onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                        checked={selectedIds.includes(row.original.id)}
                        onCheckedChange={() => toggleSelect(row.original.id)}
                        aria-label={`Select ${row.original.batchCode}`}
                    />
                </div>
            ),
        },
        {
            accessorKey: 'batchCode',
            header: 'Batch ID',
            cell: ({ row }) => (
                <Link
                    href={`/batches/${row.original.id}`}
                    onClick={(e) => e.stopPropagation()}
                    className="font-mono text-xs font-semibold text-blue-700 hover:underline"
                >
                    {row.original.batchCode}
                </Link>
            ),
        },
        {
            accessorKey: 'productName',
            header: 'Product',
            cell: ({ row }) => (
                <div>
                    <div className="flex items-center gap-1.5">
                        <span className="font-medium text-slate-900">
                            {row.original.productName}
                        </span>
                        {row.original.productType === 'PFS' && (
                            <Badge variant="purple" className="text-[10px]">
                                PFS
                            </Badge>
                        )}
                    </div>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                        {row.original.quantityKg} kg • {formatNumber(row.original.quantityUnits)}{' '}
                        {row.original.unitLabel}
                    </p>
                </div>
            ),
        },
        {
            accessorKey: 'priority',
            header: 'Priority',
            cell: ({ row }) => <StatusBadge status={row.original.priority} showDot={false} />,
        },
        {
            accessorKey: 'currentStage',
            header: 'Current Stage',
            cell: ({ row }) => (
                <span className="text-xs font-medium text-slate-700">
                    {row.original.currentStage}
                </span>
            ),
        },
        {
            accessorKey: 'status',
            header: 'Status',
            cell: ({ row }) => (
                <div className="space-y-1">
                    <StatusBadge status={row.original.status} />
                    <div className="w-20">
                        <Progress value={row.original.progressPct} className="h-1" />
                    </div>
                </div>
            ),
        },
        {
            accessorKey: 'materialReadiness',
            header: 'Materials',
            cell: ({ row }) => <StatusBadge status={row.original.materialReadiness} />,
        },
        {
            accessorKey: 'assignedMachineName',
            header: 'Machine / IBC',
            cell: ({ row }) => (
                <div className="text-[11px]">
                    <p className="text-slate-700 truncate max-w-[150px]">
                        {row.original.assignedMachineName ?? 'Unassigned'}
                    </p>
                    <p className="font-mono text-slate-500">
                        {row.original.assignedIbcCode ?? `Req ${row.original.requiredIbcSize}`}
                    </p>
                </div>
            ),
        },
        {
            accessorKey: 'deliveryDeadline',
            header: 'Deadline',
            cell: ({ row }) => (
                <span className="text-xs text-slate-600 tabular-nums whitespace-nowrap">
                    {row.original.deliveryDeadline}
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
                        href={`/batches/${row.original.id}`}
                        onClick={(e) => e.stopPropagation()}
                        title="Batch details"
                    >
                        <Eye className="h-3.5 w-3.5" />
                    </Link>
                </Button>
            ),
        },
    ];

    const QUICK_VIEWS: Array<{ id: QuickView; label: string; count: number; icon: React.ReactNode }> = [
        { id: 'all', label: 'All Monthly', count: counts.all, icon: <Package className="h-3.5 w-3.5" /> },
        { id: 'urgent', label: 'Urgent', count: counts.urgent, icon: <Flame className="h-3.5 w-3.5 text-red-600" /> },
        { id: 'delayed', label: 'Delayed', count: counts.delayed, icon: <AlertTriangle className="h-3.5 w-3.5 text-red-600" /> },
        { id: 'running', label: 'Running', count: counts.running, icon: <PlayCircle className="h-3.5 w-3.5 text-blue-600" /> },
        { id: 'pending', label: 'Pending', count: counts.pending, icon: <Clock className="h-3.5 w-3.5 text-slate-500" /> },
        { id: 'completed', label: 'Completed', count: counts.completed, icon: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> },
    ];

    return (
        <AppLayout
            title="Batch Planning"
            breadcrumbs={[{ label: 'Planning & Management' }, { label: 'Batch Planning' }]}
        >
            <div className="space-y-5">
                <PageHeader
                    title="Monthly Batch Planning & Execution Queue"
                    subtitle="Manage 1,240 monthly batches across OSD & PFS product lines with operational quick-views, bulk prioritization, and material readiness gates."
                    actions={
                        <>
                            <Button variant="outline" size="sm" asChild>
                                <Link href="/scheduler">
                                    <Sliders className="h-3.5 w-3.5" />
                                    Intelligent Scheduler
                                </Link>
                            </Button>
                            <Button size="sm" onClick={() => setCreateOpen(true)}>
                                <Plus className="h-4 w-4" />
                                Create Batch
                            </Button>
                        </>
                    }
                />

                {/* Operational Quick Views */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                    {QUICK_VIEWS.map((qv) => {
                        const active = quickView === qv.id;
                        return (
                            <button
                                key={qv.id}
                                type="button"
                                onClick={() => setQuickView(qv.id)}
                                className={`flex items-center justify-between rounded-md border p-3 text-left transition-colors cursor-pointer ${
                                    active
                                        ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-600'
                                        : 'border-slate-200 bg-white hover:border-blue-300'
                                }`}
                            >
                                <div className="min-w-0">
                                    <p className="text-[11px] font-medium text-slate-500 truncate">
                                        {qv.label}
                                    </p>
                                    <p className="mt-0.5 text-lg font-bold text-slate-900 tabular-nums">
                                        {formatNumber(qv.count)}
                                    </p>
                                </div>
                                {qv.icon}
                            </button>
                        );
                    })}
                </div>

                {/* Bulk Action Bar */}
                {selectedIds.length > 0 && (
                    <Card className="border-blue-200 bg-blue-50/60 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-medium text-blue-900">
                            {selectedIds.length} batch(es) selected
                        </span>
                        <div className="flex items-center gap-2">
                            <Button size="sm" variant="destructive" onClick={markSelectedUrgent}>
                                <Flame className="h-3.5 w-3.5" />
                                Mark Priority Urgent
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setSelectedIds([])}
                            >
                                Clear Selection
                            </Button>
                        </div>
                    </Card>
                )}

                <Card className="p-4">
                    <DataTable
                        data={filteredBatches}
                        columns={columns}
                        initialPageSize={25}
                        pageSizeOptions={[15, 25, 50, 100]}
                        searchPlaceholder="Search batch ID, product, machine..."
                        onRowClick={(row) => router.visit(`/batches/${row.id}`)}
                        toolbarExtra={
                            <>
                                <Select value={sectionFilter} onValueChange={setSectionFilter}>
                                    <SelectTrigger className="h-9 w-[160px] text-xs">
                                        <SelectValue placeholder="All Sections" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Sections</SelectItem>
                                        <SelectItem value="dispensing">Dispensing</SelectItem>
                                        <SelectItem value="granulation">Granulation</SelectItem>
                                        <SelectItem value="blending">Blending</SelectItem>
                                        <SelectItem value="compression">Compression</SelectItem>
                                        <SelectItem value="coating">Coating</SelectItem>
                                        <SelectItem value="sugar-preparation">Sugar Prep</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Select value={readinessFilter} onValueChange={setReadinessFilter}>
                                    <SelectTrigger className="h-9 w-[170px] text-xs">
                                        <SelectValue placeholder="Material Readiness" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Readiness</SelectItem>
                                        <SelectItem value="Ready">Ready</SelectItem>
                                        <SelectItem value="Shortage">Shortage</SelectItem>
                                        <SelectItem value="Sugar QA Pending">Sugar QA Pending</SelectItem>
                                        <SelectItem value="Partial">Partial</SelectItem>
                                    </SelectContent>
                                </Select>
                            </>
                        }
                        renderMobileCard={(b) => (
                            <Card className="p-3 space-y-2">
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <span className="font-mono text-xs font-semibold text-blue-700">
                                            {b.batchCode}
                                        </span>
                                        <p className="text-sm font-semibold text-slate-900">
                                            {b.productName}
                                        </p>
                                    </div>
                                    <StatusBadge status={b.priority} showDot={false} />
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <StatusBadge status={b.status} />
                                    <StatusBadge status={b.materialReadiness} />
                                </div>
                                <div className="flex justify-between text-[11px] text-slate-500">
                                    <span>Stage: {b.currentStage}</span>
                                    <span>Due: {b.deliveryDeadline}</span>
                                </div>
                            </Card>
                        )}
                    />
                </Card>

                {/* Create Batch Modal */}
                <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                    <DialogContent className="max-w-lg">
                        <DialogHeader>
                            <DialogTitle>Create New Production Batch</DialogTitle>
                            <DialogDescription>
                                Automatically inherits product routing, IBC capacity specification, and PFS Sugar QA gate.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleCreateBatch} className="space-y-3.5">
                            <div className="space-y-1.5">
                                <Label>Product</Label>
                                <Select
                                    value={newProductId}
                                    onValueChange={(id) => {
                                        setNewProductId(id);
                                        const prd = products.find((p) => p.id === id);
                                        if (prd) setNewQtyKg(String(prd.batchSizeKg));
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {products.map((p) => (
                                            <SelectItem key={p.id} value={p.id}>
                                                {p.code} — {p.name} ({p.productType})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label htmlFor="bat-qty">Batch Quantity (kg)</Label>
                                    <Input
                                        id="bat-qty"
                                        type="number"
                                        value={newQtyKg}
                                        onChange={(e) => setNewQtyKg(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Batch Priority</Label>
                                    <Select
                                        value={newPriority}
                                        onValueChange={(v: PriorityLevel) => setNewPriority(v)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Urgent">Urgent</SelectItem>
                                            <SelectItem value="High">High</SelectItem>
                                            <SelectItem value="Normal">Normal</SelectItem>
                                            <SelectItem value="Low">Low</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="bat-due">Delivery Deadline</Label>
                                <Input
                                    id="bat-due"
                                    value={newDeadline}
                                    onChange={(e) => setNewDeadline(e.target.value)}
                                    required
                                />
                            </div>
                            {selectedProduct && (
                                <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
                                    <p className="font-semibold text-slate-800">
                                        Inherited Product Routing Preview:
                                    </p>
                                    <p className="text-slate-600">
                                        {selectedProduct.routing.map((r) => r.stageName).join(' → ')}
                                    </p>
                                    <p className="text-slate-500">
                                        Required IBC: <strong>{selectedProduct.requiredIbcSize}</strong> •{' '}
                                        {selectedProduct.requiresSugarPreparation
                                            ? 'Requires QA-released Processed Sugar before Dispensing'
                                            : 'Standard Raw Material Dispensing'}
                                    </p>
                                </div>
                            )}
                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setCreateOpen(false)}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit">Create Batch</Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
