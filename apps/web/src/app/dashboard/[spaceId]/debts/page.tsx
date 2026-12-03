import { DebtsPage } from '@/parts/dashboard/debts';
import { resolveDashboardPage, type DashboardRouteProps } from '@/parts/dashboard/route-page';

export default async function Page(props: DashboardRouteProps) {
    return <DebtsPage {...await resolveDashboardPage('debts', props)} />;
}
