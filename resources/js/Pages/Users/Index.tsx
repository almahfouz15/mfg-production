import * as React from 'react';
import { type LegacyColumnDef } from '@tanstack/react-table/legacy';
import { Check, Edit3, Plus, ShieldCheck, Users as UsersIcon, X } from 'lucide-react';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import { erpService } from '@/services/erpService';
import type { RoleName, RolePermission, UserRecord } from '@/types';

const ROLES: RoleName[] = [
    'Admin',
    'Production Planner',
    'Section Supervisor',
    'Warehouse Operator',
    'QA/QC',
    'Management Viewer',
];

const PERMISSION_LABELS: Array<{ key: keyof RolePermission['permissions']; label: string }> = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'productsManage', label: 'Products & Routing' },
    { key: 'ibcManage', label: 'IBC Control' },
    { key: 'machineManage', label: 'Machines' },
    { key: 'warehouseManage', label: 'Warehouses & Materials' },
    { key: 'sectionOperate', label: 'Section Execution' },
    { key: 'batchPlan', label: 'Batch Planning' },
    { key: 'schedulerApprove', label: 'Scheduler Approval' },
    { key: 'qaRelease', label: 'QA Release' },
    { key: 'reportsExport', label: 'Reports Export' },
    { key: 'usersAdmin', label: 'Users & Roles' },
    { key: 'settingsManage', label: 'Settings' },
];

export default function UsersIndex() {
    const [users, setUsers] = React.useState<UserRecord[]>(() => erpService.getUsers());
    const rolePermissions = React.useMemo(() => erpService.getRolePermissions(), []);

    const [formOpen, setFormOpen] = React.useState(false);
    const [editingUser, setEditingUser] = React.useState<UserRecord | null>(null);
    const [name, setName] = React.useState('');
    const [email, setEmail] = React.useState('');
    const [role, setRole] = React.useState<RoleName>('Section Supervisor');
    const [department, setDepartment] = React.useState('Compression');
    const [status, setStatus] = React.useState<'Active' | 'Inactive'>('Active');

    const openAdd = () => {
        setEditingUser(null);
        setName('');
        setEmail('');
        setRole('Section Supervisor');
        setDepartment('Production Operations');
        setStatus('Active');
        setFormOpen(true);
    };

    const openEdit = (u: UserRecord) => {
        setEditingUser(u);
        setName(u.name);
        setEmail(u.email);
        setRole(u.role);
        setDepartment(u.department);
        setStatus(u.status);
        setFormOpen(true);
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !email.trim()) return;

        if (editingUser) {
            setUsers((prev) =>
                prev.map((u) =>
                    u.id === editingUser.id
                        ? { ...u, name: name.trim(), email: email.trim(), role, department, status }
                        : u
                )
            );
        } else {
            const created: UserRecord = {
                id: `USR-${users.length + 1}`,
                name: name.trim(),
                email: email.trim(),
                employeeId: `EMP-${1100 + users.length}`,
                role,
                department,
                assignedSections: [department],
                status,
                lastActive: 'Just added',
            };
            setUsers((prev) => [created, ...prev]);
        }
        setFormOpen(false);
    };

    const columns: LegacyColumnDef<UserRecord>[] = [
        {
            accessorKey: 'employeeId',
            header: 'Emp ID',
            cell: ({ row }) => (
                <span className="font-mono text-xs font-semibold text-blue-700">
                    {row.original.employeeId}
                </span>
            ),
        },
        {
            accessorKey: 'name',
            header: 'User',
            cell: ({ row }) => (
                <div>
                    <p className="font-medium text-slate-900">{row.original.name}</p>
                    <p className="text-[11px] text-slate-500">{row.original.email}</p>
                </div>
            ),
        },
        {
            accessorKey: 'role',
            header: 'Role',
            cell: ({ row }) => <Badge variant="outline">{row.original.role}</Badge>,
        },
        {
            accessorKey: 'department',
            header: 'Department',
        },
        {
            accessorKey: 'status',
            header: 'Status',
            cell: ({ row }) => <StatusBadge status={row.original.status} />,
        },
        {
            accessorKey: 'lastActive',
            header: 'Last Active',
            cell: ({ row }) => <span className="text-xs text-slate-500">{row.original.lastActive}</span>,
        },
        {
            id: 'actions',
            header: '',
            enableSorting: false,
            cell: ({ row }) => (
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => openEdit(row.original)}
                    title="Edit user"
                >
                    <Edit3 className="h-3.5 w-3.5" />
                </Button>
            ),
        },
    ];

    return (
        <AppLayout
            title="Users & Roles"
            breadcrumbs={[{ label: 'Planning & Management' }, { label: 'Users & Roles' }]}
        >
            <div className="space-y-5">
                <PageHeader
                    title="User Directory & Role-Based Access Governance"
                    subtitle="Manage plant personnel across 6 GMP operational roles: Admin, Production Planner, Section Supervisor, Warehouse Operator, QA/QC, and Management Viewer."
                    actions={
                        <Button size="sm" onClick={openAdd}>
                            <Plus className="h-4 w-4" />
                            Add User
                        </Button>
                    }
                />

                <Tabs defaultValue="users">
                    <TabsList>
                        <TabsTrigger value="users">
                            <UsersIcon className="h-3.5 w-3.5 mr-1.5" />
                            User List ({users.length})
                        </TabsTrigger>
                        <TabsTrigger value="roles">
                            <ShieldCheck className="h-3.5 w-3.5 mr-1.5" />
                            Roles &amp; Permission Matrix (6 Roles)
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="users">
                        <Card className="p-4">
                            <DataTable
                                data={users}
                                columns={columns}
                                searchPlaceholder="Search user name, email, role..."
                                renderMobileCard={(u) => (
                                    <Card className="p-3 space-y-1.5">
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <p className="text-sm font-semibold text-slate-900">
                                                    {u.name}
                                                </p>
                                                <p className="text-xs text-slate-500">{u.email}</p>
                                            </div>
                                            <StatusBadge status={u.status} />
                                        </div>
                                        <div className="flex items-center justify-between text-xs pt-1">
                                            <Badge variant="outline">{u.role}</Badge>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => openEdit(u)}
                                            >
                                                Edit
                                            </Button>
                                        </div>
                                    </Card>
                                )}
                            />
                        </Card>
                    </TabsContent>

                    <TabsContent value="roles">
                        <Card>
                            <CardHeader>
                                <CardTitle>Role Management &amp; Permission Overview</CardTitle>
                                <CardDescription>
                                    UI preview of module permissions enforced per GMP plant role
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {rolePermissions.map((rp) => (
                                        <div
                                            key={rp.role}
                                            className="rounded-md border border-slate-200 p-3 space-y-1.5"
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-semibold text-slate-900">
                                                    {rp.role}
                                                </span>
                                                <Badge variant="secondary">{rp.userCount} users</Badge>
                                            </div>
                                            <p className="text-xs text-slate-600">{rp.description}</p>
                                        </div>
                                    ))}
                                </div>

                                <div className="overflow-x-auto border border-slate-200 rounded-md">
                                    <table className="w-full text-left text-xs">
                                        <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                                            <tr>
                                                <th className="py-2.5 px-3">Permission Module</th>
                                                {rolePermissions.map((rp) => (
                                                    <th key={rp.role} className="py-2.5 px-3 text-center">
                                                        {rp.role}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {PERMISSION_LABELS.map((perm) => (
                                                <tr key={perm.key}>
                                                    <td className="py-2 px-3 font-medium text-slate-800">
                                                        {perm.label}
                                                    </td>
                                                    {rolePermissions.map((rp) => (
                                                        <td key={rp.role} className="py-2 px-3 text-center">
                                                            {rp.permissions[perm.key] ? (
                                                                <Check className="h-4 w-4 text-emerald-600 mx-auto" />
                                                            ) : (
                                                                <X className="h-4 w-4 text-slate-300 mx-auto" />
                                                            )}
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>

                {/* Add / Edit User Modal */}
                <Dialog open={formOpen} onOpenChange={setFormOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingUser ? 'Edit User' : 'Add Plant User'}</DialogTitle>
                            <DialogDescription>
                                Assign operational role and department scope (UI-only state).
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSave} className="space-y-3.5">
                            <div className="space-y-1.5">
                                <Label htmlFor="u-name">Full Name</Label>
                                <Input
                                    id="u-name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="u-email">Work Email</Label>
                                <Input
                                    id="u-email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label>Role</Label>
                                    <Select value={role} onValueChange={(v: RoleName) => setRole(v)}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {ROLES.map((r) => (
                                                <SelectItem key={r} value={r}>
                                                    {r}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-1.5">
                                    <Label>Status</Label>
                                    <Select
                                        value={status}
                                        onValueChange={(v: 'Active' | 'Inactive') => setStatus(v)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Active">Active</SelectItem>
                                            <SelectItem value="Inactive">Inactive</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="u-dept">Department / Section</Label>
                                <Input
                                    id="u-dept"
                                    value={department}
                                    onChange={(e) => setDepartment(e.target.value)}
                                />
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
                                    {editingUser ? 'Save User' : 'Add User'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
