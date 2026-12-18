import AppLayout from '@/Layouts/AppLayout';
import { SectionWorkspace } from '@/Components/sections/SectionWorkspace';
import { Card } from '@/Components/ui/card';
import { Box } from 'lucide-react';

export default function Granulation() {
    return (
        <AppLayout
            title="Granulation Section"
            breadcrumbs={[{ label: 'Production Sections' }, { label: 'Granulation' }]}
        >
            <SectionWorkspace
                sectionId="granulation"
                title="Granulation Section (Wet & Dry)"
                subtitle="Rapid Mixer Granulators (RMG), Fluid Bed Processors, and Dry Roller Compactors. Product-specific routing assigns compatible IBCs here."
                ruleSummary="IBC Assignment Starts at Granulation"
                resourceNote="Wet granulation and Dry granulation lines operate on distinct qualified machine pools. IBCs are docked at discharge and stay assigned through Compression."
                extraBanner={
                    <Card className="border-blue-200 bg-blue-50/50 p-3 flex items-center gap-2.5 text-xs text-blue-900">
                        <Box className="h-4 w-4 text-blue-700 shrink-0" />
                        <span>
                            <strong>IBC Rule:</strong> IBC assignment starts at Granulation output. Roller Compactor 02 (GRN-RLC-06) is under breakdown repair; dry granulation batches are re-routed to RLC-05 and FitzMill-03.
                        </span>
                    </Card>
                }
            />
        </AppLayout>
    );
}
