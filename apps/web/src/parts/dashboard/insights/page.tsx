'use client';

import { usePreviewSpace } from '@dashboard/preview';
import { ViewHeader } from '@dashboard/shell/view-header';
import { useDashboardNavigation } from '@dashboard/navigation';
import type { DashboardPageProps } from '@dashboard/route-page';

import { Insights } from './insights';

export function InsightsPage({ hub, month }: DashboardPageProps) {
    const { data } = usePreviewSpace(hub);
    const { href } = useDashboardNavigation();

    return (
        <>
            <ViewHeader
                data={data}
                month={month}
                description='See what is shaping your spending.'
            />
            <Insights
                data={data}
                month={month}
                categoryHref={(category) => href('expenses', { category })}
            />
        </>
    );
}
