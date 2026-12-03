'use client';

import { ViewHeader } from '../shell/view-header';
import { usePreviewSpace } from '../preview/provider';
import { useDashboardNavigation } from '../navigation';
import type { DashboardPageProps } from '../route-page';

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
