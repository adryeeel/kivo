import { notFound, redirect, RedirectType } from 'next/navigation';

import { getPreviewPeriod } from './preview/load';
import type { Hub, Category } from './helpers/finance';
import { isHub, type View, navigationByHub } from './routes';
import { type DashboardQuery, readDashboardFilters } from './filters';

export interface DashboardPageProps {
    hub: Hub;
    month: string;
    category: Category | 'all';
}

export interface DashboardRouteProps {
    params: Promise<{ spaceId: string }>;
    searchParams: Promise<DashboardQuery>;
}

export async function resolveDashboardPage(
    view: View,
    { params, searchParams }: DashboardRouteProps,
): Promise<DashboardPageProps> {
    const [{ spaceId }, query] = await Promise.all([params, searchParams]);
    if (!isHub(spaceId) || !navigationByHub[spaceId].some(({ id }) => id === view)) notFound();

    const { href, month, category, canonical } = readDashboardFilters(
        spaceId,
        view,
        getPreviewPeriod(spaceId),
        query,
    );
    if (!canonical) redirect(href, RedirectType.replace);
    return { month, category, hub: spaceId };
}
