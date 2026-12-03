import { BalancesPage } from '@/parts/dashboard/balances';
import { resolveDashboardPage, type DashboardRouteProps } from '@/parts/dashboard/route-page';

export default async function Page(props: DashboardRouteProps) {
    return <BalancesPage {...await resolveDashboardPage('balances', props)} />;
}
