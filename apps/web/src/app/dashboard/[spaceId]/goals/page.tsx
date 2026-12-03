import { GoalsPage } from '@/parts/dashboard/goals';
import { resolveDashboardPage, type DashboardRouteProps } from '@/parts/dashboard/route-page';

export default async function Page(props: DashboardRouteProps) {
    return <GoalsPage {...await resolveDashboardPage('goals', props)} />;
}
