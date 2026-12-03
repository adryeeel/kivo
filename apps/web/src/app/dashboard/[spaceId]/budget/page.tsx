import { BudgetPage } from '@/parts/dashboard/budget';
import { resolveDashboardPage, type DashboardRouteProps } from '@/parts/dashboard/route-page';

export default async function Page(props: DashboardRouteProps) {
    return <BudgetPage {...await resolveDashboardPage('budget', props)} />;
}
