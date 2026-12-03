import type { DashboardData } from '@/parts/dashboard/helpers/finance';
import { categories, formatMonth } from '@/parts/dashboard/helpers/finance';
import { getMonthExpenses, getPreviousMonth } from '@/parts/dashboard/helpers/monthly-spending';

export function getSpendingInsights(data: DashboardData, month: string) {
    const previousMonth = getPreviousMonth(month);
    const expenses = getMonthExpenses(data.expenses, month);
    const previousExpenses = getMonthExpenses(data.expenses, previousMonth);
    const total = expenses.reduce((sum, expense) => sum + expense.amountMinor, 0);
    const previousTotal = previousExpenses.reduce((sum, expense) => sum + expense.amountMinor, 0);
    const hasPrevious = data.months.some((item) => item.value === previousMonth);
    const monthLabel = formatMonth(month, data.workspace.locale);
    const previousLabel = formatMonth(previousMonth, data.workspace.locale);
    const comparison = categories
        .map((name) => {
            const amount = expenses
                .filter((expense) => expense.category === name)
                .reduce((sum, expense) => sum + expense.amountMinor, 0);
            const previous = previousExpenses
                .filter((expense) => expense.category === name)
                .reduce((sum, expense) => sum + expense.amountMinor, 0);

            return { name, amount, previous, change: amount - previous };
        })
        .filter((item) => item.amount > 0 || item.previous > 0)
        .toSorted((a, b) => Math.abs(b.change) - Math.abs(a.change) || b.amount - a.amount);
    const maximum = Math.max(1, ...comparison.flatMap((item) => [item.amount, item.previous]));
    const largest = expenses.toSorted((a, b) => b.amountMinor - a.amountMinor)[0];
    const leadingCategory = comparison.toSorted((a, b) => b.amount - a.amount)[0];

    return {
        total,
        maximum,
        largest,
        monthLabel,
        comparison,
        hasPrevious,
        previousTotal,
        previousLabel,
        leadingCategory,
        count: expenses.length,
    };
}
