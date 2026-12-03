import { upsert } from '../preview/upsert';
import type { Hub } from '../helpers/finance';
import { usePreviewSpace } from '../preview/provider';

import type { Debt, DebtPlan } from './helpers/debt';

export function useDebtActions(hub: Hub) {
    const { update, announce } = usePreviewSpace(hub);

    const saveDebt = (debt: Debt) => {
        update((space) => ({
            ...space,
            debts: upsert(space.debts, debt, true),
        }));
        announce(`Saved “${debt.name}”. Sample changes reset on reload.`);
    };

    const saveDebtPlan = (debtPlan: DebtPlan) => {
        update((space) => ({ ...space, debtPlan }));
    };

    return { saveDebt, saveDebtPlan };
}
