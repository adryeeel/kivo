'use client';

import { ViewHeader } from '@dashboard/shell/view-header';
import type { DashboardPageProps } from '@dashboard/route-page';
import { usePreviewSpace, usePreviewHouseholdShares } from '@dashboard/preview';

import { Budget } from './budget';

export function BudgetPage({ hub, month }: DashboardPageProps) {
    const { data } = usePreviewSpace(hub);
    const shares = usePreviewHouseholdShares(hub);

    return (
        <>
            <ViewHeader data={data} month={month} description='A plan for the everyday.' />
            <Budget data={data} month={month} shares={shares} />
        </>
    );
}
