import { BalancesPage } from '@dashboard/balances';
import { resolveDashboardPage, type DashboardRouteProps } from '@dashboard/route-page';

export default async function Page(props: DashboardRouteProps) {
    return <BalancesPage {...await resolveDashboardPage('balances', props)} />;
}
