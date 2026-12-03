'use client';

import { useGoalActions } from '@dashboard/goals';
import { ViewHeader } from '@dashboard/shell/view-header';
import { useDashboardNavigation } from '@dashboard/navigation';
import type { DashboardPageProps } from '@dashboard/route-page';
import { useContributionActions } from '@dashboard/contributions';
import { AddExpense, useExpenseActions } from '@dashboard/expenses';
import { usePreviewSpace, usePreviewHouseholdShares } from '@dashboard/preview';

import { Overview } from './overview';

export function OverviewPage({ hub, month }: DashboardPageProps) {
    const { data } = usePreviewSpace(hub);
    const shares = usePreviewHouseholdShares(hub);
    const { href } = useDashboardNavigation();
    const { saveExpense, splitExpense } = useExpenseActions(hub);
    const { contribute } = useGoalActions(hub);
    const { saveContribution } = useContributionActions(hub, month);
    const personal = hub === 'personal';

    return (
        <>
            <ViewHeader
                data={data}
                month={month}
                title={personal ? 'Personal overview' : 'Family overview'}
                description={
                    personal
                        ? 'Your own expenses, in your own space.'
                        : 'Your shared money, a little clearer.'
                }
                actions={
                    month <= data.asOf.slice(0, 7) && (
                        <AddExpense data={data} month={month} onSave={saveExpense} />
                    )
                }
            />
            <Overview
                data={data}
                shares={shares}
                month={month}
                links={{
                    debts: href('debts'),
                    goals: href('goals'),
                    income: href('income'),
                    expenses: href('expenses'),
                    balances: href('balances'),
                    family: href('expenses', { hub: 'family' }),
                    budget: href(personal ? 'budget' : 'expenses'),
                    category: (category) => href('expenses', { category }),
                }}
                onContribution={saveContribution}
                onContribute={contribute}
                onSplitExpense={personal ? undefined : splitExpense}
            />
        </>
    );
}
