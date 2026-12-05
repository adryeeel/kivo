import { parseAmount } from '@dashboard/utils/money';
import {
    categories,
    type Expense,
    type Category,
    type RecurringBill,
    type DashboardData,
} from '@dashboard/model';

import { equalShares, isExpenseDate } from '../../rules';

export type BillAction = { type: 'add' } | { type: 'pay' | 'edit'; bill: RecurringBill };

type BillSubmission =
    | { error: string }
    | { payment: Omit<Expense, 'id'> }
    | { bill: Omit<RecurringBill, 'id'> };

export function readBillSubmission(
    fields: FormData,
    action: BillAction,
    data: DashboardData,
    month: string,
): BillSubmission {
    const amountMinor = parseAmount(fields.get('amount'));
    if (!amountMinor) return { error: 'Enter a positive amount, such as 24.50.' };

    if (action.type === 'pay') {
        const date = fields.get('date');
        const payerId = fields.get('payer');
        const memberIds = data.members.map(({ id }) => id);
        if (
            typeof date !== 'string' ||
            typeof payerId !== 'string' ||
            !isExpenseDate(date, data) ||
            !memberIds.includes(payerId)
        ) {
            return { error: 'Choose a household member and a valid payment date.' };
        }

        return {
            payment: {
                date,
                payerId,
                amountMinor,
                description: action.bill.name,
                category: action.bill.category,
                bill: { month, id: action.bill.id },
                shares: equalShares(amountMinor, memberIds),
            },
        };
    }

    const enteredName = fields.get('name');
    const name = typeof enteredName === 'string' ? enteredName.trim() : '';
    const category = fields.get('category') as Category;
    const dueDay = Number(fields.get('dueDay'));
    if (
        !name ||
        name.length > 100 ||
        !categories.includes(category) ||
        !Number.isInteger(dueDay) ||
        dueDay < 1 ||
        dueDay > 31
    ) {
        return { error: 'Enter a name, category and a due day from 1 to 31.' };
    }

    return { bill: { name, dueDay, category, amountMinor, startMonth: month } };
}
