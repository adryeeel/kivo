'use client';

import { usePreviewSpace } from '@dashboard/preview';
import { ViewHeader } from '@dashboard/shell/view-header';
import { AddGoal, useGoalActions } from '@dashboard/goals';
import type { DashboardPageProps } from '@dashboard/route-page';

import { Savings } from './savings';

export function SavingsPage({ hub, month }: DashboardPageProps) {
    const { data } = usePreviewSpace(hub);
    const { saveGoal, contribute } = useGoalActions(hub);

    return (
        <>
            <ViewHeader
                data={data}
                month={month}
                description='Track your personal savings goals.'
                actions={<AddGoal personal currency={data.workspace.currency} onSave={saveGoal} />}
            />
            <Savings data={data} onContribute={contribute} />
        </>
    );
}
