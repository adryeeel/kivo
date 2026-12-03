import type { Hub } from '@dashboard/finance';
import { upsert } from '@dashboard/preview/upsert';
import { usePreviewSpace } from '@dashboard/preview';
import { useDashboardNavigation } from '@dashboard/navigation';

import { type Income, type TaxNotice, type TaxPayment, recordTaxPayment } from './helpers/income';

export function useIncomeActions(hub: Hub) {
    const { update, announce } = usePreviewSpace(hub);
    const { href, push } = useDashboardNavigation();

    const saveIncome = (income: Income) => {
        update((space) => ({ ...space, income: upsert(space.income, income) }));
        push(href('income', { month: income.date.slice(0, 7) }));
        announce('Private income saved. Sample changes reset on reload.');
    };

    const saveTaxNotice = (taxNotice: TaxNotice) => {
        update((space) => ({
            ...space,
            taxNotices: [...space.taxNotices, taxNotice],
        }));
        announce('Private tax notice saved. Sample changes reset on reload.');
    };

    const saveTaxPayment = (noticeId: string, payment: TaxPayment) => {
        update((space) => ({
            ...space,
            taxNotices: space.taxNotices.map((item) =>
                item.id === noticeId ? recordTaxPayment(item, payment, space.asOf) : item,
            ),
        }));
        announce('Tax payment recorded in the sample tracker. No money was moved.');
    };

    return { saveIncome, saveTaxNotice, saveTaxPayment };
}
