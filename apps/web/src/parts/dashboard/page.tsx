import { loadDashboard } from '@/parts/dashboard/helpers/load-dashboard';

import { Dashboard } from './dashboard';

export async function DashboardPage() {
    const data = await loadDashboard();

    return <Dashboard initialData={data} />;
}
