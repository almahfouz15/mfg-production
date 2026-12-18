import AppLayout from '@/Layouts/AppLayout';
import { SectionWorkspace } from '@/Components/sections/SectionWorkspace';
import { Card } from '@/Components/ui/card';
import { AlertTriangle } from 'lucide-react';

export default function Dispensing() {
    return (
        <AppLayout
            title="Dispensing Section"
            breadcrumbs={[{ label: 'Production Sections' }, { label: 'Dispensing' }]}
        >
            <SectionWorkspace
                sectionId="dispensing"
                title="Dispensing Section"
                subtitle="Raw material & API weighing booths. Verifies QA release of all APIs, excipients, and PFS processed sugar prior to issue."
                ruleSummary="Materials Released Before Dispensing • PFS Requires Sugar QA"
                resourceNote="Dispensing checks both standard Raw Material availability and QA-released Processed Sugar status for PFS batches."
                extraBanner={
                    <Card className="border-amber-200 bg-amber-50/60 p-3 flex items-center gap-2.5 text-xs text-amber-900">
                        <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
                        <span>
                            <strong>Gate Check:</strong> Batch <strong>B-2026-1193</strong> (Cefixime PFS) is currently held at Dispensing due to API-CEF-100 shortage; 3 PFS batches await Sugar QA release.
                        </span>
                    </Card>
                }
            />
        </AppLayout>
    );
}
