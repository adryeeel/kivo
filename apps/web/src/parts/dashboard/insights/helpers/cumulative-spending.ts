import type { Expense } from '@dashboard/model';
import { daysInMonth } from '@dashboard/utils/month';

export function cumulativeSpending(expenses: Expense[], month: string) {
    const days = daysInMonth(month);
    const daily = Array<number>(days + 1).fill(0);

    for (const expense of expenses) {
        if (expense.date.startsWith(`${month}-`))
            daily[Number(expense.date.slice(8))] += expense.amountMinor;
    }
    for (let day = 1; day <= days; day++) daily[day] += daily[day - 1];

    return daily;
}
