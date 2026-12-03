import { DebtsPage } from '@dashboard/debts';
import { resolveDashboardPage, type DashboardRouteProps } from '@dashboard/route-page';

export default async function Page(props: DashboardRouteProps) {
    return <DebtsPage {...await resolveDashboardPage('debts', props)} />;
}
