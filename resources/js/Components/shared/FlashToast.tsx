import * as React from 'react';
import { usePage } from '@inertiajs/react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FlashProps {
    success?: string | null;
    error?: string | null;
}

interface Toast {
    kind: 'success' | 'error';
    message: string;
}

/**
 * Global flash-message toast: shows the outcome of the last server action
 * (register / status change / remove) in the bottom-right corner.
 */
export function FlashToast() {
    const flash = (usePage().props as { flash?: FlashProps }).flash;
    const [toast, setToast] = React.useState<Toast | null>(null);

    React.useEffect(() => {
        const message = flash?.error ?? flash?.success;
        if (!message) return;

        setToast({ kind: flash?.error ? 'error' : 'success', message });

        const timer = setTimeout(() => setToast(null), 6000);

        return () => clearTimeout(timer);
    }, [flash?.success, flash?.error]);

    if (!toast) return null;

    return (
        <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[min(92vw,380px)] justify-end">
            <div
                className={cn(
                    'pointer-events-auto flex items-start gap-2.5 rounded-md border p-3 shadow-lg',
                    toast.kind === 'success'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        : 'border-red-200 bg-red-50 text-red-900'
                )}
                role="status"
            >
                {toast.kind === 'success' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                )}
                <p className="flex-1 text-xs font-medium leading-snug">{toast.message}</p>
                <button
                    type="button"
                    onClick={() => setToast(null)}
                    className="shrink-0 rounded p-0.5 opacity-60 hover:opacity-100 cursor-pointer"
                    aria-label="Dismiss message"
                >
                    <X className="h-3.5 w-3.5" />
                </button>
            </div>
        </div>
    );
}