'use client';

import { ViewHeader } from '../shell/view-header';
import { usePreviewSpace } from '../preview/provider';
import type { DashboardPageProps } from '../route-page';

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
                description='Good things happen a little at a time.'
                actions={<AddGoal currency={data.workspace.currency} onSave={saveGoal} />}
            />
            <Goals data={data} onContribute={contribute} />
        </>
    );
}
