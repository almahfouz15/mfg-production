import AppLayout from '@/Layouts/AppLayout';
import { SectionWorkspace } from '@/Components/sections/SectionWorkspace';

export default function Blending() {
    return (
        <AppLayout
            title="Blending Section"
            breadcrumbs={[{ label: 'Production Sections' }, { label: 'Blending' }]}
        >
            <SectionWorkspace
                sectionId="blending"
                title="Blending Section (Pre-Blend & Final Blend)"
                subtitle="IBC Bin Blenders, Octagonal & Double-Cone Blenders supporting single-step and multi-step blending routings."
                ruleSummary="Multi-Step Blending • IBC Remains Assigned"
                resourceNote="Products with 2-step blending execute Pre-Blending followed by Final Lubrication Blending using the same Granulation-assigned IBC."
            />
        </AppLayout>
    );
}
