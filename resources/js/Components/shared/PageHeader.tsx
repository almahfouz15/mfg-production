import * as React from 'react';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    actions?: React.ReactNode;
    ruleBadge?: React.ReactNode;
    className?: string;
}

export function PageHeader({ title, subtitle, actions, ruleBadge, className }: PageHeaderProps) {
    return (
        <div className={cn('flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between', className)}>
            <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900">
                        {title}
                    </h1>
                    {ruleBadge}
                </div>
                {subtitle && <p className="text-xs sm:text-sm text-slate-500">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
        </div>
    );
}
