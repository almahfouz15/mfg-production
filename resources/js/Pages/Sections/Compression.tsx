import AppLayout from '@/Layouts/AppLayout';
import { SectionWorkspace } from '@/Components/sections/SectionWorkspace';
import { Card } from '@/Components/ui/card';
import { Clock } from 'lucide-react';

export default function Compression() {
    return (
        <AppLayout
            title="Compression Section"
            breadcrumbs={[{ label: 'Production Sections' }, { label: 'Compression' }]}
        >
            <SectionWorkspace
                sectionId="compression"
                title="Compression Section"
                subtitle="High-speed rotary tablet presses. IBCs remain docked during tableting and enter mandatory 90-minute CIP cleaning upon completion."
                ruleSummary="90-Minute IBC Cleaning Triggered After Compression"
                resourceNote="Press 04 (CMP-KIL-04) is currently in breakdown; Fette 2090i and 3090i are running at >90% utilization."
                extraBanner={
                    <Card className="border-amber-200 bg-amber-50/60 p-3 flex items-center gap-2.5 text-xs text-amber-900">
                        <Clock className="h-4 w-4 text-amber-700 shrink-0" />
                        <span>
                            <strong>Mandatory Rule:</strong> Once Compression completes for a batch, its assigned IBC immediately enters a <strong>90-minute cleaning cycle</strong> followed by QA swab release before returning to Available status.
                        </span>
                    </Card>
                }
            />
        </AppLayout>
    );
}
