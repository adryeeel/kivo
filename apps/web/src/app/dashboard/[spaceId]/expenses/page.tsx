import { ExpensesPage } from '@dashboard/expenses';
import { resolveDashboardPage, type DashboardRouteProps } from '@dashboard/route-page';

export default async function Page(props: DashboardRouteProps) {
    return <ExpensesPage {...await resolveDashboardPage('expenses', props)} />;
}
