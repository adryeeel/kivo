import type { Metadata } from 'next';

import { DashboardPage } from '@/parts/dashboard';

export const metadata: Metadata = {
    title: 'Dashboard | Kivo',
    robots: { index: false, follow: false },
};

export default function Page() {
    return <DashboardPage />;
}
