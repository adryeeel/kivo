'use client';

import { ViewHeader } from '../shell/view-header';
import { usePreviewSpace } from '../preview/provider';
import type { DashboardPageProps } from '../route-page';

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
