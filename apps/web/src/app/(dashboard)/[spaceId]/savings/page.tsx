import { SavingsPage } from '@dashboard/savings';
import { resolveDashboardPage, type DashboardRouteProps } from '@dashboard/route-page';

export default async function Page(props: DashboardRouteProps) {
    return <SavingsPage {...await resolveDashboardPage('savings', props)} />;
}
