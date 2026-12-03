import type { HouseholdShares } from '@dashboard/finance';
import type { Expense, DashboardData } from '@dashboard/finance';
import { getMonthlySpending } from '@dashboard/helpers/monthly-spending';
import { incomeAfterWithholding } from '@dashboard/income/helpers/income';

export function getOverviewHistory(data: DashboardData, shares: HouseholdShares, month: string) {
    const isPersonal = data.workspace.kind === 'personal';
    const months = new Set([
        ...data.months.map((item) => item.value),
        ...data.expenses.map((item) => item.date.slice(0, 7)),
        ...(isPersonal ? data.income.map((item) => item.date.slice(0, 7)) : []),
        ...(isPersonal ? Object.keys(shares) : []),
    ]);

    return [...months]
        .filter((value) => value <= month && value <= data.asOf.slice(0, 7))
        .toSorted()
        .slice(-6)
        .map((value) => {
            const spending = getMonthlySpending(data, shares, value);
            const income = isPersonal
                ? data.income
                      .filter((item) => item.date.startsWith(value))
                      .reduce((sum, item) => sum + incomeAfterWithholding(item), 0)
                : 0;

            return {
                income,
                month: value,
                budget: spending.budget,
                spending: spending.budgetSpent,
            };
        });
}

export function getRollingSpending(expenses: Expense[], endDate: string) {
    const end = new Date(`${endDate}T12:00:00Z`);
    const start = new Date(end);
    start.setUTCDate(start.getUTCDate() - 29);
    const previousStart = new Date(start);
    previousStart.setUTCDate(previousStart.getUTCDate() - 30);
    const startDate = start.toISOString().slice(0, 10);
    const previousStartDate = previousStart.toISOString().slice(0, 10);
    const current = expenses
        .filter((item) => item.date >= startDate && item.date <= endDate)
        .reduce((sum, item) => sum + item.amountMinor, 0);
    const previous = expenses
        .filter((item) => item.date >= previousStartDate && item.date < startDate)
        .reduce((sum, item) => sum + item.amountMinor, 0);

    return { current, endDate, previous, startDate };
}
