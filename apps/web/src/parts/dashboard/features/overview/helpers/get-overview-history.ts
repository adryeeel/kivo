import type { DashboardData } from '@/parts/dashboard/helpers/finance';
import { getMonthlySpending } from '@/parts/dashboard/helpers/monthly-spending';
import { incomeAfterWithholding } from '@/parts/dashboard/features/income/helpers/income';

export function getOverviewHistory(data: DashboardData, family: DashboardData, month: string) {
    const isPersonal = data.workspace.kind === 'personal';
    const months = new Set([
        ...(isPersonal
            ? data.months.map((item) => item.value)
            : data.contributions.map((item) => item.month)),
        ...data.expenses.map((item) => item.date.slice(0, 7)),
        ...(isPersonal ? data.income.map((item) => item.date.slice(0, 7)) : []),
        ...(isPersonal ? family.expenses.map((item) => item.date.slice(0, 7)) : []),
    ]);

    return [...months]
        .filter((value) => value <= month && value <= data.asOf.slice(0, 7))
        .toSorted()
        .slice(-6)
        .map((value) => {
            const spending = getMonthlySpending(data, family, value);
            if (isPersonal) {
                const income = data.income
                    .filter((item) => item.date.startsWith(value))
                    .reduce((sum, item) => sum + incomeAfterWithholding(item), 0);
                return { income, month: value, spending: spending.budgetSpent };
            }

            // Expense history follows payment dates so the breakdown adds up to total spending.
            const recurring = spending.currentExpenses.reduce(
                (sum, expense) => sum + (expense.bill ? expense.amountMinor : 0),
                0,
            );
            const agreed = data.contributions
                .filter((contribution) => contribution.month === value)
                .reduce<number | null>(
                    (sum, contribution) => (sum ?? 0) + contribution.amountMinor,
                    null,
                );

            return {
                agreed,
                recurring,
                month: value,
                spending: spending.total,
                oneOff: spending.total - recurring,
            };
        });
}
