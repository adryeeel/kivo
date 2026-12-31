'use client';

import { usePreviewSpace } from '@dashboard/preview';
import { useExpenseActions } from '@dashboard/expenses';
import { ViewHeader } from '@dashboard/shell/view-header';
import type { DashboardPageProps } from '@dashboard/route-page';

import { Balances } from './balances';

export function BalancesPage({ hub, month }: DashboardPageProps) {
    const { data, announce } = usePreviewSpace(hub);
    const { splitExpense } = useExpenseActions(hub);

    const confirmSplit = (id: string, participants: string[]) => {
        splitExpense(id, participants);
        announce('Split confirmed. Family balances updated.');
    };

    return (
        <>
            <ViewHeader
                data={data}
                month={month}
                description='Shared expenses and repayments across all months.'
            />
            <Balances data={data} expanded onSplitExpense={confirmSplit} />
        </>
    );
}
