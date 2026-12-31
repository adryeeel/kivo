'use client';

import { useGoalActions } from '@dashboard/goals';
import { ViewHeader } from '@dashboard/shell/view-header';
import { useDashboardNavigation } from '@dashboard/navigation';
import type { DashboardPageProps } from '@dashboard/route-page';
import { useContributionActions } from '@dashboard/contributions';
import { usePreviewReminders } from '@dashboard/preview/reminders';
import { AddExpense, useExpenseActions } from '@dashboard/expenses';
import { usePreviewSpace, usePreviewHouseholdShares } from '@dashboard/preview';

import { Overview } from './overview';

export function OverviewPage({ hub, month }: DashboardPageProps) {
    const { data } = usePreviewSpace(hub);
    const { debt, taxes, reviewPayment } = usePreviewReminders();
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
                        ? 'Your private spending and share of family costs.'
                        : 'Shared expenses, balances and goals.'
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
                debt={debt}
                taxes={taxes}
                onReviewPayment={reviewPayment}
                month={month}
                links={{
                    debts: href('debts'),
                    goals: href('goals'),
                    income: href('income'),
                    expenses: href('expenses'),
                    balances: href('balances'),
                    category: (category) => href('expenses', { category }),
                }}
                onContribution={saveContribution}
                onContribute={contribute}
                onSplitExpense={personal ? undefined : splitExpense}
            />
        </>
    );
}
