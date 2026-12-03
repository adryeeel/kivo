'use client';

import { ViewHeader } from '@dashboard/shell/view-header';
import { usePreviewPaymentReview } from '@dashboard/preview';
import type { DashboardPageProps } from '@dashboard/route-page';
import { useContributionActions } from '@dashboard/contributions';
import { usePreviewSpace, usePreviewHouseholdContributions } from '@dashboard/preview';

import { useIncomeActions } from './actions';
import { AddIncome } from './components/add-income';
import { IncomeAndTaxes } from './income-and-taxes';

export function IncomePage({ hub, month }: DashboardPageProps) {
    const review = usePreviewPaymentReview()?.paymentReview;
    const { data } = usePreviewSpace(hub);
    const contributions = usePreviewHouseholdContributions(month);
    const { saveIncome, saveTaxNotice, saveTaxPayment } = useIncomeActions(hub);
    const { saveContribution } = useContributionActions(hub, month);

    return (
        <>
            <ViewHeader
                data={data}
                month={month}
                description='Private income. Shared home contributions.'
                actions={
                    <AddIncome
                        month={month}
                        months={data.months.map(({ value }) => value)}
                        asOf={data.asOf}
                        currency={data.workspace.currency}
                        onSave={saveIncome}
                    />
                }
            />
            <IncomeAndTaxes
                key={review?.view === 'income' ? review.revision : 0}
                reviewNoticeId={review?.view === 'income' ? review.noticeId : undefined}
                data={data}
                contributions={contributions}
                month={month}
                onSave={saveIncome}
                onNotice={saveTaxNotice}
                onPayment={saveTaxPayment}
                onContribution={saveContribution}
            />
        </>
    );
}
