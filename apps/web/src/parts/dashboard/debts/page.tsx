'use client';

import { usePreviewSpace } from '@dashboard/preview';
import { ViewHeader } from '@dashboard/shell/view-header';
import { usePreviewPaymentReview } from '@dashboard/preview';
import type { DashboardPageProps } from '@dashboard/route-page';

import { Debts } from './debts';
import { useDebtActions } from './actions';

export function DebtsPage({ hub, month }: DashboardPageProps) {
    const review = usePreviewPaymentReview()?.paymentReview;
    const { data } = usePreviewSpace(hub);
    const { saveDebt, saveDebtPlan } = useDebtActions(hub);

    return (
        <>
            <ViewHeader
                data={data}
                month={month}
                description='Track your borrowing. Plan your payoff.'
            />
            <Debts
                key={review?.view === 'debts' ? review.revision : 0}
                reviewMonth={review?.view === 'debts' ? review.month : undefined}
                data={data}
                onSave={saveDebt}
                onPlanChange={saveDebtPlan}
            />
        </>
    );
}
