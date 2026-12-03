import { OverviewPage } from '@dashboard/overview';
import { resolveDashboardPage, type DashboardRouteProps } from '@dashboard/route-page';

export default async function Page(props: DashboardRouteProps) {
    return <OverviewPage {...await resolveDashboardPage('overview', props)} />;
}
