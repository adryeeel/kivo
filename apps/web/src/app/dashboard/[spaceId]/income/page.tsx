import { IncomePage } from '@/parts/dashboard/income';
import { resolveDashboardPage, type DashboardRouteProps } from '@/parts/dashboard/route-page';

export default async function Page(props: DashboardRouteProps) {
    return <IncomePage {...await resolveDashboardPage('income', props)} />;
}
