import { InsightsPage } from '@/parts/dashboard/insights';
import { resolveDashboardPage, type DashboardRouteProps } from '@/parts/dashboard/route-page';

export default async function Page(props: DashboardRouteProps) {
    return <InsightsPage {...await resolveDashboardPage('insights', props)} />;
}
