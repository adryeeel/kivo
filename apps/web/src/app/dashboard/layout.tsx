import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { PreviewProvider } from '@dashboard/preview';
import { DashboardShell } from '@dashboard/shell/dashboard-shell';
import { loadDashboard, getPreviewPeriod } from '@dashboard/preview/load';

export const metadata: Metadata = {
    title: 'Dashboard | Kivo',
    robots: { index: false, follow: false },
};

export default async function Layout({ children }: { children: ReactNode }) {
    const initialData = await loadDashboard();

    return (
        <PreviewProvider initialData={initialData}>
            <DashboardShell
                periods={{
                    family: getPreviewPeriod('family'),
                    personal: getPreviewPeriod('personal'),
                }}
            >
                {children}
            </DashboardShell>
        </PreviewProvider>
    );
}
