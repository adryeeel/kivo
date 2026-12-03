import { InsightsPage } from '@dashboard/insights';
import { resolveDashboardPage, type DashboardRouteProps } from '@dashboard/route-page';

export default async function Page(props: DashboardRouteProps) {
    return <InsightsPage {...await resolveDashboardPage('insights', props)} />;
}
