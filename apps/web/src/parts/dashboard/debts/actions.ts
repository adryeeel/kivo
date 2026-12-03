import type { Hub } from '@dashboard/finance';
import { upsert } from '@dashboard/preview/upsert';
import { usePreviewSpace } from '@dashboard/preview';

import type { Debt, DebtPlanUpdate } from './helpers/debt';

export function useDebtActions(hub: Hub) {
    const { update, announce } = usePreviewSpace(hub);

    const saveDebt = (debt: Debt) => {
        update((space) => ({
            ...space,
            debts: upsert(space.debts, debt, true),
        }));
        announce(`Saved “${debt.name}”. Sample changes reset on reload.`);
    };

    const saveDebtPlan = (updatePlan: DebtPlanUpdate) => {
        update((space) => ({ ...space, debtPlan: updatePlan(space.debtPlan) }));
    };

    return { saveDebt, saveDebtPlan };
}
