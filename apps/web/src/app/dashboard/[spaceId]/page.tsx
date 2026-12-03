import { OverviewPage } from '@/parts/dashboard/overview';
import { resolveDashboardPage, type DashboardRouteProps } from '@/parts/dashboard/route-page';

export default async function Page(props: DashboardRouteProps) {
    return <OverviewPage {...await resolveDashboardPage('overview', props)} />;
}
