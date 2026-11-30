import { Dashboard } from './dashboard';
import { loadDashboard } from './helpers/load-dashboard';

export async function DashboardPage() {
    const data = await loadDashboard();

    return <Dashboard initialData={data} />;
}
