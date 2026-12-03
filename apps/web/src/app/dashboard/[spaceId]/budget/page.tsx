import { BudgetPage } from '@dashboard/budget';
import { resolveDashboardPage, type DashboardRouteProps } from '@dashboard/route-page';

export default async function Page(props: DashboardRouteProps) {
    return <BudgetPage {...await resolveDashboardPage('budget', props)} />;
}
