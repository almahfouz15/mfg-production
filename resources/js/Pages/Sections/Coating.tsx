import AppLayout from '@/Layouts/AppLayout';
import { SectionWorkspace } from '@/Components/sections/SectionWorkspace';
import { Card } from '@/Components/ui/card';
import { CheckCircle2 } from 'lucide-react';

export default function Coating() {
    return (
        <AppLayout
            title="Coating Section"
            breadcrumbs={[{ label: 'Production Sections' }, { label: 'Coating' }]}
        >
            <SectionWorkspace
                sectionId="coating"
                title="Coating Section (Optional Film & Sugar Coating)"
                subtitle="Perforated film coaters and sugar coating pans. Coating is product-specific and does not require IBC allocation."
                ruleSummary="Optional Stage • No IBC Required"
                resourceNote="Only products configured with Coating in their product routing enter this section. IBCs are released back to CIP wash after Compression."
                extraBanner={
                    <Card className="border-emerald-200 bg-emerald-50/50 p-3 flex items-center gap-2.5 text-xs text-emerald-900">
                        <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                        <span>
                            <strong>Resource Rule:</strong> Coating does <strong>not</strong> require an IBC. Film-coated products transition here in standard drums after compression while the IBC enters its 90-minute cleaning wash.
                        </span>
                    </Card>
                }
            />
        </AppLayout>
    );
}
