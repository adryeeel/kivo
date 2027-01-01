'use client';

import { usePreviewSpace } from '@dashboard/preview';
import { ViewHeader } from '@dashboard/shell/view-header';
import type { DashboardPageProps } from '@dashboard/route-page';

import { Goals } from './goals';
import { useGoalActions } from './actions';
import { AddGoal } from './components/add-goal';

export function GoalsPage({ hub, month }: DashboardPageProps) {
    const { data } = usePreviewSpace(hub);
    const { saveGoal, contribute } = useGoalActions(hub);

    return (
        <>
            <ViewHeader
                data={data}
                month={month}
                description='Plan monthly savings and track your shared goals.'
                actions={<AddGoal currency={data.workspace.currency} onSave={saveGoal} />}
            />
            <Goals data={data} onContribute={contribute} />
        </>
    );
}
