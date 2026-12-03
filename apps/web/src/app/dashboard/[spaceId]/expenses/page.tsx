import { ExpensesPage } from '@/parts/dashboard/expenses';
import { resolveDashboardPage, type DashboardRouteProps } from '@/parts/dashboard/route-page';

export default async function Page(props: DashboardRouteProps) {
    return <ExpensesPage {...await resolveDashboardPage('expenses', props)} />;
}
