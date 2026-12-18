import * as React from 'react';
import { Link } from '@inertiajs/react';
import { Card } from '@/Components/ui/card';
import { cn } from '@/lib/utils';

interface KpiCardProps {
    label: string;
    value: string | number;
    subtext?: string;
    icon?: React.ReactNode;
    accent?: 'blue' | 'green' | 'amber' | 'red' | 'slate' | 'indigo';
    href?: string;
    className?: string;
}

const ACCENT_CLASSES: Record<NonNullable<KpiCardProps['accent']>, string> = {
    blue: 'bg-blue-50 text-blue-700 border-blue-100',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    amber: 'bg-amber-50 text-amber-700 border-amber-100',
    red: 'bg-red-50 text-red-700 border-red-100',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
    indigo: 'bg-indigo-50 text-indigo-700 border-indigo-100',
};

export function KpiCard({
    label,
    value,
    subtext,
    icon,
    accent = 'blue',
    href,
    className,
}: KpiCardProps) {
    const content = (
        <Card
            className={cn(
                'p-3.5 sm:p-4 transition-colors',
                href && 'hover:border-blue-300 hover:bg-slate-50/40 cursor-pointer',
                className
            )}
        >
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 truncate">
                        {label}
                    </p>
                    <p className="mt-1.5 text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                        {value}
                    </p>
                </div>
                {icon && (
                    <div
                        className={cn(
                            'flex h-8 w-8 shrink-0 items-center justify-center rounded-md border',
                            ACCENT_CLASSES[accent]
                        )}
                    >
                        {icon}
                    </div>
                )}
            </div>
            {subtext && <p className="mt-1.5 text-xs text-slate-500 truncate">{subtext}</p>}
        </Card>
    );

    if (href) {
        return <Link href={href}>{content}</Link>;
    }
    return content;
}
