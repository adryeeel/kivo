import { GoalsPage } from '@dashboard/goals';
import { resolveDashboardPage, type DashboardRouteProps } from '@dashboard/route-page';

export default async function Page(props: DashboardRouteProps) {
    return <GoalsPage {...await resolveDashboardPage('goals', props)} />;
}
