'use client';

import { ViewHeader } from '../shell/view-header';
import type { DashboardPageProps } from '../route-page';
import { usePreviewSpace, usePreviewHouseholdShares } from '../preview/provider';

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
