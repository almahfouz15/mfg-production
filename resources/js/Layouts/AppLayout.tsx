import * as React from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Activity,
    BarChart3,
    Bell,
    Box,
    CalendarDays,
    Candy,
    CheckCircle2,
    ChevronDown,
    ChevronRight,
    Cog,
    Cpu,
    Factory,
    FlaskConical,
    History,
    Layers,
    LayoutDashboard,
    LogOut,
    Menu,
    Package,
    PanelLeftClose,
    PanelLeftOpen,
    Pill,
    Scale,
    Search,
    Settings,
    ShieldCheck,
    Sliders,
    Sparkles,
    Users,
    Warehouse,
    X,
} from 'lucide-react';
import { Button } from '@/Components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/Components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/Components/ui/popover';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/Components/ui/tooltip';
import { erpService } from '@/services/erpService';
import { FlashToast } from '@/Components/shared/FlashToast';
import type { AuthProps, BreadcrumbItem, NotificationItem } from '@/types';
import { cn } from '@/lib/utils';

interface NavItem {
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    matchPrefix?: string;
    /** Module key checked against the signed-in user's allowed modules. */
    module: string;
}

interface NavGroup {
    id: string;
    label: string;
    items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
    {
        id: 'main',
        label: 'Main',
        items: [{ label: 'Dashboard', href: '/', icon: LayoutDashboard, module: 'dashboard' }],
    },
    {
        id: 'assets',
        label: 'Assets',
        items: [
            { label: 'Products', href: '/products', icon: Pill, matchPrefix: '/products', module: 'products' },
            { label: 'IBC Management', href: '/ibcs', icon: Box, matchPrefix: '/ibcs', module: 'ibcs' },
            { label: 'Machine Management', href: '/machines', icon: Cpu, matchPrefix: '/machines', module: 'machines' },
            { label: 'Raw Materials', href: '/raw-materials', icon: FlaskConical, matchPrefix: '/raw-materials', module: 'raw-materials' },
            { label: 'Warehouses', href: '/warehouses', icon: Warehouse, matchPrefix: '/warehouses', module: 'warehouses' },
        ],
    },
    {
        id: 'sections',
        label: 'Production Sections',
        items: [
            { label: 'Dispensing', href: '/sections/dispensing', icon: Scale, module: 'sections' },
            { label: 'Granulation', href: '/sections/granulation', icon: Layers, module: 'sections' },
            { label: 'Blending', href: '/sections/blending', icon: Cog, module: 'sections' },
            { label: 'Compression', href: '/sections/compression', icon: Factory, module: 'sections' },
            { label: 'Coating', href: '/sections/coating', icon: Sparkles, module: 'sections' },
            { label: 'Sugar Preparation', href: '/sections/sugar-preparation', icon: Candy, module: 'sections' },
        ],
    },
    {
        id: 'planning',
        label: 'Planning & Management',
        items: [
            { label: 'Batch Planning', href: '/batches', icon: Package, matchPrefix: '/batches', module: 'batches' },
            { label: 'Intelligent Scheduler', href: '/scheduler', icon: Sliders, module: 'scheduler' },
            { label: 'Schedule Calendar', href: '/calendar', icon: CalendarDays, module: 'calendar' },
            { label: 'Reports & Analytics', href: '/reports', icon: BarChart3, module: 'reports' },
            { label: 'Users & Roles', href: '/users', icon: Users, module: 'users' },
            { label: 'Activity Logs', href: '/activity-logs', icon: History, module: 'activity-logs' },
            { label: 'Settings', href: '/settings', icon: Settings, module: 'settings' },
        ],
    },
];

interface AppLayoutProps {
    title: string;
    breadcrumbs?: BreadcrumbItem[];
    children: React.ReactNode;
}

export default function AppLayout({ title, breadcrumbs = [], children }: AppLayoutProps) {
    const page = usePage();
    const { auth } = page.props as unknown as { auth: AuthProps };
    const currentPath = page.url.split('?')[0];
    const currentUser = auth?.user ?? null;
    const allowedModules = auth?.modules ?? [];

    const visibleGroups = React.useMemo(
        () =>
            NAV_GROUPS.map((group) => ({
                ...group,
                items: group.items.filter((item) => allowedModules.includes(item.module)),
            })).filter((group) => group.items.length > 0),
        [allowedModules]
    );

    const [collapsed, setCollapsed] = React.useState(false);
    const [mobileOpen, setMobileOpen] = React.useState(false);
    const [expandedGroups, setExpandedGroups] = React.useState<Record<string, boolean>>({
        main: true,
        assets: true,
        sections: true,
        planning: true,
    });

    const [searchQuery, setSearchQuery] = React.useState('');
    const [searchOpen, setSearchOpen] = React.useState(false);
    const searchResults = React.useMemo(
        () => erpService.globalSearch(searchQuery),
        [searchQuery]
    );

    const [notifications, setNotifications] = React.useState<NotificationItem[]>(() =>
        erpService.getNotifications()
    );
    const unreadCount = notifications.filter((n) => !n.read).length;

    const isItemActive = (item: NavItem) => {
        if (item.href === '/') return currentPath === '/';
        if (item.matchPrefix) {
            return currentPath === item.href || currentPath.startsWith(`${item.matchPrefix}/`);
        }
        return currentPath === item.href;
    };

    const toggleGroup = (id: string) => {
        setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const markAllRead = () => {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    };

    const handleNotificationClick = (item: NotificationItem) => {
        setNotifications((prev) =>
            prev.map((n) => (n.id === item.id ? { ...n, read: true } : n))
        );
        router.visit(item.href);
    };

    const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => {
        const isCompact = collapsed && !isMobile;

        return (
            <div className="flex h-full flex-col bg-slate-950 text-slate-200 select-none">
                {/* Brand Header */}
                <div className="flex h-14 items-center justify-between border-b border-slate-800/80 px-3.5 shrink-0">
                    <Link
                        href="/"
                        onClick={() => isMobile && setMobileOpen(false)}
                        className="flex items-center gap-2.5 min-w-0"
                    >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-blue-600 text-white font-bold text-xs shadow-xs">
                            PP
                        </div>
                        {!isCompact && (
                            <div className="min-w-0">
                                <p className="text-sm font-semibold tracking-tight text-white truncate">
                                    PharmaPlan ERP
                                </p>
                                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400 truncate">
                                    MES • Unit II OSD/PFS
                                </p>
                            </div>
                        )}
                    </Link>

                    {isMobile ? (
                        <button
                            type="button"
                            onClick={() => setMobileOpen(false)}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                            aria-label="Close navigation"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setCollapsed((c) => !c)}
                            className="hidden lg:flex rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
                            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                        >
                            {collapsed ? (
                                <PanelLeftOpen className="h-4 w-4" />
                            ) : (
                                <PanelLeftClose className="h-4 w-4" />
                            )}
                        </button>
                    )}
                </div>

                {/* Navigation Groups */}
                <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
                    {visibleGroups.map((group) => {
                        const isExpanded = expandedGroups[group.id] ?? true;

                        return (
                            <div key={group.id} className="space-y-1">
                                {!isCompact && (
                                    <button
                                        type="button"
                                        onClick={() => toggleGroup(group.id)}
                                        className="flex w-full items-center justify-between px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 hover:text-slate-200 cursor-pointer"
                                    >
                                        <span>{group.label}</span>
                                        {isExpanded ? (
                                            <ChevronDown className="h-3 w-3" />
                                        ) : (
                                            <ChevronRight className="h-3 w-3" />
                                        )}
                                    </button>
                                )}

                                {(isCompact || isExpanded) && (
                                    <div className="space-y-0.5">
                                        {group.items.map((item) => {
                                            const active = isItemActive(item);
                                            const Icon = item.icon;
                                            const linkNode = (
                                                <Link
                                                    key={item.href}
                                                    href={item.href}
                                                    onClick={() => isMobile && setMobileOpen(false)}
                                                    className={cn(
                                                        'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium transition-colors',
                                                        isCompact && 'justify-center px-2',
                                                        active
                                                            ? 'bg-blue-600 text-white shadow-xs'
                                                            : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                                                    )}
                                                >
                                                    <Icon
                                                        className={cn(
                                                            'h-4 w-4 shrink-0',
                                                            active ? 'text-white' : 'text-slate-400'
                                                        )}
                                                    />
                                                    {!isCompact && (
                                                        <span className="truncate">{item.label}</span>
                                                    )}
                                                </Link>
                                            );

                                            if (isCompact) {
                                                return (
                                                    <Tooltip key={item.href} delayDuration={100}>
                                                        <TooltipTrigger asChild>{linkNode}</TooltipTrigger>
                                                        <TooltipContent side="right">
                                                            {item.label}
                                                        </TooltipContent>
                                                    </Tooltip>
                                                );
                                            }
                                            return linkNode;
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </nav>

                {/* Sidebar Bottom User Profile */}
                <div className="border-t border-slate-800/80 p-3 shrink-0">
                    <div
                        className={cn(
                            'flex items-center gap-2.5 rounded-md bg-slate-900/90 p-2 border border-slate-800',
                            isCompact && 'justify-center p-1.5'
                        )}
                    >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-700 text-xs font-semibold text-white">
                            {currentUser?.initials ?? '—'}
                        </div>
                        {!isCompact && (
                            <div className="min-w-0 flex-1">
                                <p className="text-xs font-medium text-white truncate">
                                    {currentUser?.name ?? 'Guest'}
                                </p>
                                <p className="text-[11px] text-slate-400 truncate">
                                    {currentUser?.role ?? 'Unauthenticated'}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <TooltipProvider>
            <Head title={title} />
            <div className="min-h-screen flex bg-slate-50 text-slate-900">
                {/* Desktop Fixed Sidebar */}
                <aside
                    className={cn(
                        'hidden lg:block shrink-0 border-r border-slate-800 bg-slate-950 transition-all duration-200 sticky top-0 h-screen z-30',
                        collapsed ? 'w-[64px]' : 'w-[248px]'
                    )}
                >
                    <SidebarContent />
                </aside>

                {/* Mobile Drawer Overlay */}
                {mobileOpen && (
                    <div className="fixed inset-0 z-50 lg:hidden flex">
                        <div
                            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
                            onClick={() => setMobileOpen(false)}
                        />
                        <aside className="relative z-10 w-[264px] max-w-[85vw] h-full shadow-2xl">
                            <SidebarContent isMobile />
                        </aside>
                    </div>
                )}

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col min-w-0">
                    {/* Top Navigation Bar */}
                    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-slate-200 bg-white px-3 sm:px-5">
                        {/* Left: Mobile Menu + Breadcrumbs / Title */}
                        <div className="flex items-center gap-2.5 min-w-0">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="lg:hidden h-8 w-8 text-slate-600"
                                onClick={() => setMobileOpen(true)}
                                aria-label="Open menu"
                            >
                                <Menu className="h-5 w-5" />
                            </Button>

                            <div className="min-w-0">
                                {breadcrumbs.length > 0 ? (
                                    <nav
                                        aria-label="Breadcrumb"
                                        className="flex items-center gap-1 text-[11px] text-slate-500 overflow-hidden"
                                    >
                                        <Link href="/" className="hover:text-slate-800 truncate">
                                            ERP
                                        </Link>
                                        {breadcrumbs.map((crumb, idx) => (
                                            <React.Fragment key={`${crumb.label}-${idx}`}>
                                                <span className="text-slate-300">/</span>
                                                {crumb.href ? (
                                                    <Link
                                                        href={crumb.href}
                                                        className="hover:text-slate-800 truncate"
                                                    >
                                                        {crumb.label}
                                                    </Link>
                                                ) : (
                                                    <span className="text-slate-700 font-medium truncate">
                                                        {crumb.label}
                                                    </span>
                                                )}
                                            </React.Fragment>
                                        ))}
                                    </nav>
                                ) : (
                                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                                        <Activity className="h-3 w-3 text-emerald-600" />
                                        <span>Plant Status: Active • Shift B</span>
                                    </div>
                                )}
                                <p className="text-sm font-semibold text-slate-900 truncate leading-tight">
                                    {title}
                                </p>
                            </div>
                        </div>

                        {/* Right: Global Search + Date + Notifications + Profile */}
                        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                            {/* Global Search */}
                            <div className="relative hidden md:block w-64 lg:w-80">
                                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onFocus={() => setSearchOpen(true)}
                                    onBlur={() => setTimeout(() => setSearchOpen(false), 180)}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setSearchOpen(true);
                                    }}
                                    placeholder="Search batch, product, machine, IBC..."
                                    className="h-8 w-full rounded-md border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                                />
                                {searchOpen && searchQuery.trim().length > 0 && (
                                    <div className="absolute left-0 right-0 top-9 z-50 rounded-md border border-slate-200 bg-white shadow-xl overflow-hidden">
                                        {searchResults.length === 0 ? (
                                            <div className="px-3 py-3 text-xs text-slate-500">
                                                No matching batches, assets, or materials.
                                            </div>
                                        ) : (
                                            <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                                                {searchResults.map((res, idx) => (
                                                    <button
                                                        key={`${res.href}-${idx}`}
                                                        type="button"
                                                        onMouseDown={() => {
                                                            setSearchQuery('');
                                                            setSearchOpen(false);
                                                            router.visit(res.href);
                                                        }}
                                                        className="flex w-full items-start justify-between gap-2 px-3 py-2 text-left hover:bg-slate-50 cursor-pointer"
                                                    >
                                                        <div className="min-w-0">
                                                            <p className="text-xs font-medium text-slate-900 truncate">
                                                                {res.title}
                                                            </p>
                                                            <p className="text-[11px] text-slate-500 truncate">
                                                                {res.subtitle}
                                                            </p>
                                                        </div>
                                                        <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                                                            {res.type}
                                                        </span>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Current Date Pill */}
                            <div className="hidden xl:flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 tabular-nums">
                                <CalendarDays className="h-3.5 w-3.5 text-slate-500" />
                                <span>Dec 18, 2026</span>
                                <span className="text-slate-300">|</span>
                                <span className="text-blue-700">Shift B</span>
                            </div>

                            {/* Notifications Popover */}
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="relative h-8 w-8"
                                        aria-label="Notifications"
                                    >
                                        <Bell className="h-4 w-4 text-slate-600" />
                                        {unreadCount > 0 && (
                                            <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-semibold text-white tabular-nums">
                                                {unreadCount}
                                            </span>
                                        )}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent align="end" className="w-80 sm:w-96 p-0">
                                    <div className="flex items-center justify-between border-b border-slate-100 px-3.5 py-2.5">
                                        <div>
                                            <p className="text-xs font-semibold text-slate-900">
                                                Plant Alerts & Notifications
                                            </p>
                                            <p className="text-[11px] text-slate-500">
                                                {unreadCount} unread operational alerts
                                            </p>
                                        </div>
                                        {unreadCount > 0 && (
                                            <button
                                                type="button"
                                                onClick={markAllRead}
                                                className="text-[11px] font-medium text-blue-700 hover:underline cursor-pointer"
                                            >
                                                Mark all read
                                            </button>
                                        )}
                                    </div>
                                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                                        {notifications.map((n) => (
                                            <button
                                                key={n.id}
                                                type="button"
                                                onClick={() => handleNotificationClick(n)}
                                                className={cn(
                                                    'flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left hover:bg-slate-50 cursor-pointer',
                                                    !n.read && 'bg-blue-50/40'
                                                )}
                                            >
                                                <span
                                                    className={cn(
                                                        'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                                                        n.severity === 'critical'
                                                            ? 'bg-red-600'
                                                            : n.severity === 'warning'
                                                              ? 'bg-amber-500'
                                                              : 'bg-blue-600'
                                                    )}
                                                />
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className="text-xs font-medium text-slate-900 truncate">
                                                            {n.title}
                                                        </p>
                                                        <span className="text-[10px] text-slate-400 shrink-0">
                                                            {n.timeAgo}
                                                        </span>
                                                    </div>
                                                    <p className="mt-0.5 text-[11px] text-slate-600 line-clamp-2">
                                                        {n.message}
                                                    </p>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </PopoverContent>
                            </Popover>

                            {/* User Profile Dropdown */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button
                                        type="button"
                                        className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-2 py-1 text-left hover:bg-slate-50 cursor-pointer"
                                    >
                                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-[11px] font-semibold text-white">
                                            {currentUser?.initials ?? '—'}
                                        </div>
                                        <div className="hidden sm:block">
                                            <p className="text-xs font-medium text-slate-800 leading-none">
                                                {currentUser?.name ?? 'Guest'}
                                            </p>
                                            <p className="text-[10px] text-slate-500 leading-tight mt-0.5">
                                                {currentUser?.role ?? 'Guest'}
                                            </p>
                                        </div>
                                        <ChevronDown className="h-3.5 w-3.5 text-slate-400 hidden sm:block" />
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-60">
                                    <DropdownMenuLabel>
                                        <p className="text-xs font-semibold text-slate-900">
                                            {currentUser?.name ?? 'Guest'}
                                        </p>
                                        <p className="text-[11px] font-normal text-slate-500">
                                            {currentUser?.email}
                                        </p>
                                        <p className="mt-1 inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                                            {currentUser?.role}
                                            {currentUser?.employeeId ? ` • ${currentUser.employeeId}` : ''}
                                        </p>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    {allowedModules.includes('batches') && (
                                        <DropdownMenuItem onSelect={() => router.visit('/batches')}>
                                            <Package className="h-4 w-4 text-slate-500" />
                                            <span>Batch Planning Queue</span>
                                        </DropdownMenuItem>
                                    )}
                                    {allowedModules.includes('scheduler') && (
                                        <DropdownMenuItem onSelect={() => router.visit('/scheduler')}>
                                            <Sliders className="h-4 w-4 text-slate-500" />
                                            <span>Intelligent Scheduler</span>
                                        </DropdownMenuItem>
                                    )}
                                    {allowedModules.includes('users') && (
                                        <DropdownMenuItem onSelect={() => router.visit('/users')}>
                                            <ShieldCheck className="h-4 w-4 text-slate-500" />
                                            <span>Roles & Permissions</span>
                                        </DropdownMenuItem>
                                    )}
                                    {allowedModules.includes('settings') && (
                                        <DropdownMenuItem onSelect={() => router.visit('/settings')}>
                                            <Settings className="h-4 w-4 text-slate-500" />
                                            <span>Plant Settings</span>
                                        </DropdownMenuItem>
                                    )}
                                    {allowedModules.includes('activity-logs') && (
                                        <DropdownMenuItem onSelect={() => router.visit('/activity-logs')}>
                                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                            <span>UI-First Demo Session</span>
                                        </DropdownMenuItem>
                                    )}
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        onSelect={() =>
                                            router.post('/logout', {}, { preserveScroll: false })
                                        }
                                        className="text-red-600 focus:text-red-700"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        <span>Sign Out</span>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </header>

                    {/* Mobile Search Bar */}
                    <div className="border-b border-slate-200 bg-white px-3 py-2 md:hidden">
                        <div className="relative">
                            <Search className="pointer-events-none absolute left-2.5 top-2 h-4 w-4 text-slate-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onFocus={() => setSearchOpen(true)}
                                onBlur={() => setTimeout(() => setSearchOpen(false), 180)}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setSearchOpen(true);
                                }}
                                placeholder="Search batch, product, machine, IBC..."
                                className="h-8 w-full rounded-md border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                            />
                            {searchOpen && searchQuery.trim().length > 0 && (
                                <div className="absolute left-0 right-0 top-9 z-50 rounded-md border border-slate-200 bg-white shadow-xl max-h-64 overflow-y-auto divide-y divide-slate-100">
                                    {searchResults.length === 0 ? (
                                        <div className="px-3 py-2.5 text-xs text-slate-500">
                                            No matching records found.
                                        </div>
                                    ) : (
                                        searchResults.map((res, idx) => (
                                            <button
                                                key={`${res.href}-m-${idx}`}
                                                type="button"
                                                onMouseDown={() => {
                                                    setSearchQuery('');
                                                    setSearchOpen(false);
                                                    router.visit(res.href);
                                                }}
                                                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left hover:bg-slate-50 cursor-pointer"
                                            >
                                                <div className="min-w-0">
                                                    <p className="text-xs font-medium text-slate-900 truncate">
                                                        {res.title}
                                                    </p>
                                                    <p className="text-[11px] text-slate-500 truncate">
                                                        {res.subtitle}
                                                    </p>
                                                </div>
                                                <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                                                    {res.type}
                                                </span>
                                            </button>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Page Content */}
                    <main className="flex-1 p-3 sm:p-5 lg:p-6 max-w-[1600px] w-full mx-auto">
                        {children}
                    </main>

                    <FlashToast />
                </div>
            </div>
        </TooltipProvider>
    );
}
