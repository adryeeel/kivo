'use client';

import { usePreviewSpace } from '@dashboard/preview';
import { ViewHeader } from '@dashboard/shell/view-header';
import type { DashboardPageProps } from '@dashboard/route-page';

import { Debts } from './debts';
import { useDebtActions } from './actions';
import { AddDebt } from './components/add-debt';
import { maxTrackedDebts } from './helpers/debt';

export function DebtsPage({ hub, month }: DashboardPageProps) {
    const { data } = usePreviewSpace(hub);
    const { saveDebt, saveDebtPlan } = useDebtActions(hub);

    return (
        <>
            <ViewHeader
                data={data}
                month={month}
                description='Track your borrowing. Plan your payoff.'
                actions={
                    <AddDebt
                        currency={data.workspace.currency}
                        onSave={saveDebt}
                        disabled={data.debts.length >= maxTrackedDebts}
                    />
                }
            />
            <Debts data={data} onSave={saveDebt} onPlanChange={saveDebtPlan} />
        </>
    );
}
