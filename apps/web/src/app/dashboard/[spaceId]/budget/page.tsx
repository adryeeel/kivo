import { readDashboardFilters } from '@dashboard/filters';
import { getPreviewPeriod } from '@dashboard/preview/load';
import type { DashboardRouteProps } from '@dashboard/route-page';
import { notFound, redirect, RedirectType } from 'next/navigation';

export default async function Page({ params, searchParams }: DashboardRouteProps) {
    const [{ spaceId }, query] = await Promise.all([params, searchParams]);
    if (spaceId !== 'personal') notFound();
    const { href } = readDashboardFilters('personal', 'expenses', getPreviewPeriod('personal'), {
        month: query.month,
    });
    redirect(href, RedirectType.replace);
}
