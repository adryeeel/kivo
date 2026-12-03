import { IncomePage } from '@dashboard/income';
import { resolveDashboardPage, type DashboardRouteProps } from '@dashboard/route-page';

export default async function Page(props: DashboardRouteProps) {
    return <IncomePage {...await resolveDashboardPage('income', props)} />;
}
