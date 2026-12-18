import * as React from 'react';
import {
    flexRender,
    type RowData,
    type SortingState,
    type PaginationState,
} from '@tanstack/react-table';
import {
    useLegacyTable,
    getCoreRowModel,
    getSortedRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    type LegacyColumnDef,
} from '@tanstack/react-table/legacy';
import {
    ArrowDown,
    ArrowUp,
    ArrowUpDown,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Search,
} from 'lucide-react';
import { Input } from '@/Components/ui/input';
import { Button } from '@/Components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/Components/ui/table';
import { cn } from '@/lib/utils';

interface DataTableProps<TData extends RowData> {
    data: TData[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    columns: LegacyColumnDef<TData, any>[];
    searchPlaceholder?: string;
    initialPageSize?: number;
    pageSizeOptions?: number[];
    toolbarExtra?: React.ReactNode;
    renderMobileCard?: (row: TData) => React.ReactNode;
    onRowClick?: (row: TData) => void;
    emptyMessage?: string;
    hideSearch?: boolean;
}

export function DataTable<TData extends RowData>({
    data,
    columns,
    searchPlaceholder = 'Search records...',
    initialPageSize = 15,
    pageSizeOptions = [10, 15, 25, 50, 100],
    toolbarExtra,
    renderMobileCard,
    onRowClick,
    emptyMessage = 'No matching records found.',
    hideSearch = false,
}: DataTableProps<TData>) {
    const [sorting, setSorting] = React.useState<SortingState>([]);
    const [globalFilter, setGlobalFilter] = React.useState('');
    const [pagination, setPagination] = React.useState<PaginationState>({
        pageIndex: 0,
        pageSize: initialPageSize,
    });

    const table = useLegacyTable<TData>({
        data,
        columns,
        state: {
            sorting,
            globalFilter,
            pagination,
        },
        onSortingChange: setSorting,
        onGlobalFilterChange: setGlobalFilter,
        onPaginationChange: setPagination,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
    });

    const rows = table.getRowModel().rows;
    const totalFiltered = table.getFilteredRowModel().rows.length;
    const pageCount = Math.max(1, table.getPageCount());
    const currentPage = table.getState().pagination.pageIndex + 1;

    return (
        <div className="space-y-3">
            {(!hideSearch || toolbarExtra) && (
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                    {!hideSearch ? (
                        <div className="relative w-full sm:max-w-xs">
                            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                            <Input
                                value={globalFilter}
                                onChange={(e) => {
                                    setGlobalFilter(e.target.value);
                                    table.setPageIndex(0);
                                }}
                                placeholder={searchPlaceholder}
                                className="pl-8 h-9 text-xs sm:text-sm"
                            />
                        </div>
                    ) : (
                        <div />
                    )}
                    {toolbarExtra && (
                        <div className="flex flex-wrap items-center gap-2">{toolbarExtra}</div>
                    )}
                </div>
            )}

            {/* Mobile Card View when provided */}
            {renderMobileCard && (
                <div className="grid grid-cols-1 gap-2.5 md:hidden">
                    {rows.length === 0 ? (
                        <div className="rounded-md border border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
                            {emptyMessage}
                        </div>
                    ) : (
                        rows.map((row) => (
                            <div
                                key={row.id}
                                onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                                className={cn(onRowClick && 'cursor-pointer')}
                            >
                                {renderMobileCard(row.original)}
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* Desktop Table (and mobile fallback if renderMobileCard is omitted) */}
            <div
                className={cn(
                    'rounded-md border border-slate-200 bg-white overflow-hidden',
                    renderMobileCard ? 'hidden md:block' : 'block'
                )}
            >
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id} className="hover:bg-transparent">
                                {headerGroup.headers.map((header) => {
                                    const canSort = header.column.getCanSort();
                                    const sorted = header.column.getIsSorted();
                                    return (
                                        <TableHead key={header.id}>
                                            {header.isPlaceholder ? null : canSort ? (
                                                <button
                                                    type="button"
                                                    onClick={header.column.getToggleSortingHandler()}
                                                    className="inline-flex items-center gap-1 font-semibold hover:text-slate-900 cursor-pointer select-none"
                                                >
                                                    {flexRender(
                                                        header.column.columnDef.header,
                                                        header.getContext()
                                                    )}
                                                    {sorted === 'asc' ? (
                                                        <ArrowUp className="h-3 w-3 text-blue-700" />
                                                    ) : sorted === 'desc' ? (
                                                        <ArrowDown className="h-3 w-3 text-blue-700" />
                                                    ) : (
                                                        <ArrowUpDown className="h-3 w-3 text-slate-300" />
                                                    )}
                                                </button>
                                            ) : (
                                                flexRender(
                                                    header.column.columnDef.header,
                                                    header.getContext()
                                                )
                                            )}
                                        </TableHead>
                                    );
                                })}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {rows.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={columns.length}
                                    className="h-24 text-center text-xs text-slate-500"
                                >
                                    {emptyMessage}
                                </TableCell>
                            </TableRow>
                        ) : (
                            rows.map((row) => (
                                <TableRow
                                    key={row.id}
                                    onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                                    className={cn(onRowClick && 'cursor-pointer')}
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id}>
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext()
                                            )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-500 pt-1">
                <div className="flex items-center gap-2">
                    <span className="tabular-nums">
                        Showing{' '}
                        <strong className="text-slate-800">
                            {totalFiltered === 0
                                ? 0
                                : pagination.pageIndex * pagination.pageSize + 1}
                        </strong>
                        –
                        <strong className="text-slate-800">
                            {Math.min((pagination.pageIndex + 1) * pagination.pageSize, totalFiltered)}
                        </strong>{' '}
                        of <strong className="text-slate-800">{totalFiltered}</strong> records
                    </span>
                </div>

                <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2">
                    <div className="flex items-center gap-1.5">
                        <span>Rows</span>
                        <Select
                            value={String(pagination.pageSize)}
                            onValueChange={(val) => {
                                table.setPageSize(Number(val));
                            }}
                        >
                            <SelectTrigger className="h-7 w-[68px] text-xs px-2">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {pageSizeOptions.map((size) => (
                                    <SelectItem key={size} value={String(size)}>
                                        {size}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex items-center gap-1">
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => table.setPageIndex(0)}
                            disabled={!table.getCanPreviousPage()}
                            aria-label="First page"
                        >
                            <ChevronsLeft className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => table.previousPage()}
                            disabled={!table.getCanPreviousPage()}
                            aria-label="Previous page"
                        >
                            <ChevronLeft className="h-3.5 w-3.5" />
                        </Button>
                        <span className="px-2 text-xs font-medium text-slate-700 tabular-nums">
                            {currentPage} / {pageCount}
                        </span>
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => table.nextPage()}
                            disabled={!table.getCanNextPage()}
                            aria-label="Next page"
                        >
                            <ChevronRight className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => table.setPageIndex(pageCount - 1)}
                            disabled={!table.getCanNextPage()}
                            aria-label="Last page"
                        >
                            <ChevronsRight className="h-3.5 w-3.5" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
