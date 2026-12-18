import * as React from 'react';
import { Link, router } from '@inertiajs/react';
import { type LegacyColumnDef } from '@tanstack/react-table/legacy';
import { Edit3, Eye, Layers, Pill, Plus } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { DataTable } from '@/Components/shared/DataTable';
import { KpiCard } from '@/Components/shared/KpiCard';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { erpService } from '@/services/erpService';
import type { GranulationType, IbcSize, Product, ProductType } from '@/types';
import { formatMinutes, formatNumber } from '@/lib/utils';

const IBC_SIZES: IbcSize[] = ['50L', '100L', '150L', '300L', '500L', '1000L', '1500L'];

export default function ProductsIndex() {
    const [products, setProducts] = React.useState<Product[]>(() => erpService.getProducts());
    const [typeFilter, setTypeFilter] = React.useState<string>('all');
    const [granulationFilter, setGranulationFilter] = React.useState<string>('all');

    const [formOpen, setFormOpen] = React.useState(false);
    const [editingProduct, setEditingProduct] = React.useState<Product | null>(null);

    // Form state
    const [code, setCode] = React.useState('');
    const [name, setName] = React.useState('');
    const [productType, setProductType] = React.useState<ProductType>('Normal');
    const [granulationType, setGranulationType] = React.useState<GranulationType>('Wet Granulation');
    const [blendingStepsCount, setBlendingStepsCount] = React.useState<number>(2);
    const [requiresCoating, setRequiresCoating] = React.useState(true);
    const [requiresSugarPreparation, setRequiresSugarPreparation] = React.useState(false);
    const [batchSizeKg, setBatchSizeKg] = React.useState('500');
    const [batchSizeUnits, setBatchSizeUnits] = React.useState('750000');
    const [requiredIbcSize, setRequiredIbcSize] = React.useState<IbcSize>('1000L');
    const [ibcCompatibilityGroup, setIbcCompatibilityGroup] = React.useState('Standard Solid Oral (SS-316L)');

    const openCreateModal = () => {
        setEditingProduct(null);
        setCode(`FG-NEW-${products.length + 1}`);
        setName('');
        setProductType('Normal');
        setGranulationType('Wet Granulation');
        setBlendingStepsCount(2);
        setRequiresCoating(true);
        setRequiresSugarPreparation(false);
        setBatchSizeKg('500');
        setBatchSizeUnits('750000');
        setRequiredIbcSize('1000L');
        setIbcCompatibilityGroup('Standard Solid Oral (SS-316L)');
        setFormOpen(true);
    };

    const openEditModal = (product: Product, e: React.MouseEvent) => {
        e.stopPropagation();
        setEditingProduct(product);
        setCode(product.code);
        setName(product.name);
        setProductType(product.productType);
        setGranulationType(product.granulationType);
        setBlendingStepsCount(product.blendingStepsCount);
        setRequiresCoating(product.requiresCoating);
        setRequiresSugarPreparation(product.requiresSugarPreparation);
        setBatchSizeKg(String(product.batchSizeKg));
        setBatchSizeUnits(String(product.batchSizeUnits));
        setRequiredIbcSize(product.requiredIbcSize);
        setIbcCompatibilityGroup(product.ibcCompatibilityGroup);
        setFormOpen(true);
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !code.trim()) return;

        const baseTemplate = products[0];
        const nextRouting = [
            ...(requiresSugarPreparation
                ? [
                      {
                          stepOrder: 1,
                          stageName: 'Sugar Preparation' as const,
                          sectionId: 'sugar-preparation' as const,
                          required: true,
                          estimatedMinutes: 210,
                          eligibleMachineIds: ['MCH-SUG-01', 'MCH-SUG-04'],
                          requiresIbc: false,
                      },
                  ]
                : []),
            {
                stepOrder: 1,
                stageName: 'Dispensing' as const,
                sectionId: 'dispensing' as const,
                required: true,
                estimatedMinutes: 90,
                eligibleMachineIds: ['MCH-DSP-01', 'MCH-DSP-02'],
                requiresIbc: false,
            },
            ...(granulationType !== 'Direct Compression'
                ? [
                      {
                          stepOrder: 2,
                          stageName: granulationType,
                          sectionId: 'granulation' as const,
                          required: true,
                          estimatedMinutes: granulationType === 'Wet Granulation' ? 180 : 150,
                          eligibleMachineIds:
                              granulationType === 'Wet Granulation'
                                  ? ['MCH-GRN-01', 'MCH-GRN-02']
                                  : ['MCH-GRN-05', 'MCH-GRN-07'],
                          requiresIbc: true,
                      },
                  ]
                : []),
            ...(blendingStepsCount >= 2
                ? [
                      {
                          stepOrder: 3,
                          stageName: 'Pre-Blending' as const,
                          sectionId: 'blending' as const,
                          required: true,
                          estimatedMinutes: 55,
                          eligibleMachineIds: ['MCH-BLD-01', 'MCH-BLD-02'],
                          requiresIbc: true,
                      },
                  ]
                : []),
            {
                stepOrder: 4,
                stageName: 'Final Blending' as const,
                sectionId: 'blending' as const,
                required: true,
                estimatedMinutes: 45,
                eligibleMachineIds: ['MCH-BLD-01', 'MCH-BLD-03'],
                requiresIbc: true,
            },
            {
                stepOrder: 5,
                stageName: 'Compression' as const,
                sectionId: 'compression' as const,
                required: true,
                estimatedMinutes: 240,
                eligibleMachineIds: ['MCH-CMP-01', 'MCH-CMP-02'],
                requiresIbc: true,
            },
            ...(requiresCoating
                ? [
                      {
                          stepOrder: 6,
                          stageName: 'Coating' as const,
                          sectionId: 'coating' as const,
                          required: true,
                          estimatedMinutes: 190,
                          eligibleMachineIds: ['MCH-COT-01', 'MCH-COT-02'],
                          requiresIbc: false,
                      },
                  ]
                : []),
        ].map((step, i) => ({ ...step, stepOrder: i + 1 }));

        const totalMinutes = nextRouting.reduce((s, r) => s + r.estimatedMinutes, 0);

        if (editingProduct) {
            setProducts((prev) =>
                prev.map((p) =>
                    p.id === editingProduct.id
                        ? {
                              ...p,
                              code: code.trim(),
                              name: name.trim(),
                              productType,
                              granulationType,
                              blendingStepsCount,
                              requiresCoating,
                              requiresSugarPreparation,
                              batchSizeKg: Number(batchSizeKg) || p.batchSizeKg,
                              batchSizeUnits: Number(batchSizeUnits) || p.batchSizeUnits,
                              requiredIbcSize,
                              ibcCompatibilityGroup,
                              routing: nextRouting,
                              totalEstimatedMinutes: totalMinutes,
                          }
                        : p
                )
            );
        } else {
            const newId = `PRD-${String(products.length + 1).padStart(3, '0')}`;
            const created: Product = {
                ...baseTemplate,
                id: newId,
                code: code.trim(),
                name: name.trim(),
                dosageForm:
                    productType === 'PFS'
                        ? 'PFS Granules'
                        : requiresCoating
                          ? 'Film-Coated Tablet'
                          : 'Tablet',
                productType,
                granulationType,
                blendingStepsCount,
                requiresCoating,
                requiresSugarPreparation,
                batchSizeKg: Number(batchSizeKg) || 500,
                batchSizeUnits: Number(batchSizeUnits) || 750000,
                unitLabel: productType === 'PFS' ? 'sachets' : 'tablets',
                requiredIbcSize,
                ibcCompatibilityGroup,
                routing: nextRouting,
                totalEstimatedMinutes: totalMinutes,
                activeMonthlyDemandBatches: 25,
                status: 'Active',
            };
            setProducts((prev) => [created, ...prev]);
        }

        setFormOpen(false);
    };

    const filteredProducts = React.useMemo(
        () =>
            products.filter((p) => {
                if (typeFilter !== 'all' && p.productType !== typeFilter) return false;
                if (granulationFilter !== 'all' && p.granulationType !== granulationFilter)
                    return false;
                return true;
            }),
        [products, typeFilter, granulationFilter]
    );

    const columns: LegacyColumnDef<Product>[] = [
        {
            accessorKey: 'code',
            header: 'Product Code',
            cell: ({ row }) => (
                <Link
                    href={`/products/${row.original.id}`}
                    onClick={(e) => e.stopPropagation()}
                    className="font-mono text-xs font-semibold text-blue-700 hover:underline"
                >
                    {row.original.code}
                </Link>
            ),
        },
        {
            accessorKey: 'name',
            header: 'Product Name',
            cell: ({ row }) => (
                <div>
                    <p className="font-medium text-slate-900">{row.original.name}</p>
                    <p className="text-[11px] text-slate-500">{row.original.dosageForm}</p>
                </div>
            ),
        },
        {
            accessorKey: 'productType',
            header: 'Type',
            cell: ({ row }) => (
                <div className="flex items-center gap-1.5">
                    <StatusBadge status={row.original.productType} showDot={false} />
                    {row.original.requiresSugarPreparation && (
                        <Badge variant="warning" className="text-[10px]">
                            Sugar QA
                        </Badge>
                    )}
                </div>
            ),
        },
        {
            accessorKey: 'batchSizeKg',
            header: 'Batch Size',
            cell: ({ row }) => (
                <div className="tabular-nums">
                    <p className="font-medium text-slate-800">{row.original.batchSizeKg} kg</p>
                    <p className="text-[11px] text-slate-500">
                        {formatNumber(row.original.batchSizeUnits)} {row.original.unitLabel}
                    </p>
                </div>
            ),
        },
        {
            accessorKey: 'granulationType',
            header: 'Routing Config',
            cell: ({ row }) => (
                <div className="space-y-0.5">
                    <p className="text-xs font-medium text-slate-800">
                        {row.original.granulationType}
                    </p>
                    <p className="text-[11px] text-slate-500">
                        {row.original.blendingStepsCount}x Blend •{' '}
                        {row.original.requiresCoating ? 'Coated' : 'Uncoated'} •{' '}
                        {row.original.routing.length} stages
                    </p>
                </div>
            ),
        },
        {
            accessorKey: 'requiredIbcSize',
            header: 'IBC Spec',
            cell: ({ row }) => (
                <div>
                    <Badge variant="outline" className="font-mono text-[11px]">
                        {row.original.requiredIbcSize}
                    </Badge>
                    <p className="mt-0.5 text-[10px] text-slate-500 truncate max-w-[140px]">
                        {row.original.ibcCompatibilityGroup}
                    </p>
                </div>
            ),
        },
        {
            accessorKey: 'totalEstimatedMinutes',
            header: 'Est. Cycle',
            cell: ({ row }) => (
                <span className="tabular-nums font-medium text-slate-700">
                    {formatMinutes(row.original.totalEstimatedMinutes)}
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
                        onClick={(e) => openEditModal(row.original, e)}
                        title="Edit product"
                    >
                        <Edit3 className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
                        <Link
                            href={`/products/${row.original.id}`}
                            onClick={(e) => e.stopPropagation()}
                            title="View routing & BOM"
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
            title="Product Management"
            breadcrumbs={[{ label: 'Assets' }, { label: 'Products' }]}
        >
            <div className="space-y-5">
                <PageHeader
                    title="Product Master & Configurable Routings"
                    subtitle="Manage 24 pharmaceutical SKUs, wet/dry granulation pathways, multi-step blending, optional coating, and PFS sugar rules."
                    actions={
                        <Button size="sm" onClick={openCreateModal}>
                            <Plus className="h-4 w-4" />
                            Create Product
                        </Button>
                    }
                />

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <KpiCard
                        label="Total Products"
                        value={products.length}
                        subtext="23 Active • 1 Validation"
                        icon={<Pill className="h-4 w-4" />}
                        accent="blue"
                    />
                    <KpiCard
                        label="PFS Formulations"
                        value={products.filter((p) => p.productType === 'PFS').length}
                        subtext="Require QA-released Sugar"
                        icon={<Layers className="h-4 w-4" />}
                        accent="indigo"
                    />
                    <KpiCard
                        label="Wet / Dry Granulation"
                        value={`${products.filter((p) => p.granulationType === 'Wet Granulation').length} / ${products.filter((p) => p.granulationType === 'Dry Granulation').length}`}
                        subtext="Direct Comp: 4 SKUs"
                        accent="slate"
                    />
                    <KpiCard
                        label="Coated Products"
                        value={products.filter((p) => p.requiresCoating).length}
                        subtext="Optional stage (No IBC)"
                        accent="green"
                    />
                </div>

                <Card className="p-4">
                    <DataTable
                        data={filteredProducts}
                        columns={columns}
                        searchPlaceholder="Search product code or name..."
                        onRowClick={(row) => router.visit(`/products/${row.id}`)}
                        toolbarExtra={
                            <>
                                <Select value={typeFilter} onValueChange={setTypeFilter}>
                                    <SelectTrigger className="h-9 w-[140px] text-xs">
                                        <SelectValue placeholder="Product Type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Types</SelectItem>
                                        <SelectItem value="Normal">Normal OSD</SelectItem>
                                        <SelectItem value="PFS">PFS (Sugar Prep)</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Select
                                    value={granulationFilter}
                                    onValueChange={setGranulationFilter}
                                >
                                    <SelectTrigger className="h-9 w-[170px] text-xs">
                                        <SelectValue placeholder="Granulation" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Granulations</SelectItem>
                                        <SelectItem value="Wet Granulation">Wet Granulation</SelectItem>
                                        <SelectItem value="Dry Granulation">Dry Granulation</SelectItem>
                                        <SelectItem value="Direct Compression">Direct Compression</SelectItem>
                                    </SelectContent>
                                </Select>
                            </>
                        }
                        renderMobileCard={(p) => (
                            <Card className="p-3 space-y-2">
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <p className="font-mono text-xs font-semibold text-blue-700">
                                            {p.code}
                                        </p>
                                        <p className="text-sm font-semibold text-slate-900">
                                            {p.name}
                                        </p>
                                    </div>
                                    <StatusBadge status={p.productType} showDot={false} />
                                </div>
                                <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                                    <span>Batch: {p.batchSizeKg} kg</span>
                                    <span>IBC: {p.requiredIbcSize}</span>
                                    <span>{p.granulationType}</span>
                                    <span>{p.routing.length} stages • {formatMinutes(p.totalEstimatedMinutes)}</span>
                                </div>
                            </Card>
                        )}
                    />
                </Card>

                {/* Create / Edit Product Modal */}
                <Dialog open={formOpen} onOpenChange={setFormOpen}>
                    <DialogContent className="max-w-xl">
                        <DialogHeader>
                            <DialogTitle>
                                {editingProduct ? `Edit Product — ${editingProduct.code}` : 'Create New Product'}
                            </DialogTitle>
                            <DialogDescription>
                                Configure batch specification, IBC requirements, and product-specific production routing.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSave} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label htmlFor="prd-code">Product Code</Label>
                                    <Input
                                        id="prd-code"
                                        value={code}
                                        onChange={(e) => setCode(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="prd-name">Product Name</Label>
                                    <Input
                                        id="prd-name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="e.g. Cefuroxime 500mg FC"
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Product Type</Label>
                                    <Select
                                        value={productType}
                                        onValueChange={(val: ProductType) => {
                                            setProductType(val);
                                            if (val === 'PFS') setRequiresSugarPreparation(true);
                                        }}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Normal">Normal</SelectItem>
                                            <SelectItem value="PFS">PFS (Powder for Suspension)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Granulation Pathway</Label>
                                    <Select
                                        value={granulationType}
                                        onValueChange={(val: GranulationType) => setGranulationType(val)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Wet Granulation">Wet Granulation</SelectItem>
                                            <SelectItem value="Dry Granulation">Dry Granulation</SelectItem>
                                            <SelectItem value="Direct Compression">Direct Compression</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="prd-kg">Batch Size (kg)</Label>
                                    <Input
                                        id="prd-kg"
                                        type="number"
                                        value={batchSizeKg}
                                        onChange={(e) => setBatchSizeKg(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="prd-units">Batch Output (Units)</Label>
                                    <Input
                                        id="prd-units"
                                        type="number"
                                        value={batchSizeUnits}
                                        onChange={(e) => setBatchSizeUnits(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Required IBC Size</Label>
                                    <Select
                                        value={requiredIbcSize}
                                        onValueChange={(val: IbcSize) => setRequiredIbcSize(val)}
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
                                    <Label>Blending Steps</Label>
                                    <Select
                                        value={String(blendingStepsCount)}
                                        onValueChange={(v) => setBlendingStepsCount(Number(v))}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="1">1 Step (Final Blend)</SelectItem>
                                            <SelectItem value="2">2 Steps (Pre-Blend + Final Blend)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="prd-compat">IBC Compatibility Group</Label>
                                <Input
                                    id="prd-compat"
                                    value={ibcCompatibilityGroup}
                                    onChange={(e) => setIbcCompatibilityGroup(e.target.value)}
                                />
                            </div>

                            <div className="flex flex-wrap gap-5 rounded-md border border-slate-200 bg-slate-50 p-3">
                                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                                    <Checkbox
                                        checked={requiresCoating}
                                        onCheckedChange={(v) => setRequiresCoating(Boolean(v))}
                                    />
                                    Include Coating Stage (No IBC Required)
                                </label>
                                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                                    <Checkbox
                                        checked={requiresSugarPreparation}
                                        onCheckedChange={(v) => setRequiresSugarPreparation(Boolean(v))}
                                    />
                                    Requires Processed Sugar &amp; QA Release (PFS)
                                </label>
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
                                    {editingProduct ? 'Save Changes' : 'Create Product'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
