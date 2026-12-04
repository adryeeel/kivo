import { usePreviewSpace } from '@dashboard/preview';
import { equalShares } from '@dashboard/expenses/rules';
import { useDashboardNavigation } from '@dashboard/navigation';
import { type Hub, type Expense, type RecurringBill } from '@dashboard/model';
import { isBillActive, changeRecurringBill } from '@dashboard/helpers/household-plan';

export function useExpenseActions(hub: Hub) {
    const { update, announce } = usePreviewSpace(hub);
    const { href, push } = useDashboardNavigation();

    const saveExpense = (expense: Expense) => {
        update((space) => ({ ...space, expenses: [expense, ...space.expenses] }));
        push(href('expenses', { month: expense.date.slice(0, 7) }));
        announce(`Added “${expense.description}”. Sample changes reset on reload.`);
    };

    const saveBill = (bill: RecurringBill) => {
        update((space) => ({
            ...space,
            recurringBills: [...(space.recurringBills ?? []), bill],
        }));
    };

    const changeBill = (id: string, month: string, replacement?: RecurringBill) => {
        update((space) => changeRecurringBill(space, id, month, replacement));
    };

    const recordBillPayment = (expense: Expense) => {
        const bill = expense.bill;
        if (!bill) return;

        update((space) => {
            if (
                bill.month > space.asOf.slice(0, 7) ||
                !space.recurringBills?.some(
                    (item) => item.id === bill.id && isBillActive(item, bill.month),
                ) ||
                space.expenses.some(
                    (item) => item.bill?.id === bill.id && item.bill.month === bill.month,
                )
            ) {
                return space;
            }
            return { ...space, expenses: [expense, ...space.expenses] };
        });
    };

    const splitExpense = (id: string, participants: string[]) => {
        update((space) => {
            const memberIds = space.members
                .map(({ id }) => id)
                .filter((id) => participants.includes(id));
            if (!memberIds.length) return space;

            return {
                ...space,
                expenses: space.expenses.map((expense) =>
                    expense.id === id && expense.splitPending
                        ? {
                              ...expense,
                              splitPending: undefined,
                              shares: equalShares(expense.amountMinor, memberIds),
                          }
                        : expense,
                ),
            };
        });
    };

    return { saveBill, changeBill, saveExpense, splitExpense, recordBillPayment };
}
