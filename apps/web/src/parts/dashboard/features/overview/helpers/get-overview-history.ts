import { incomeAfterWithholding } from '../../income/helpers/income';
import type { Expense, DashboardData } from '../../../helpers/finance';
import { getMonthlySpending } from '../../../helpers/monthly-spending';

export function getOverviewHistory(data: DashboardData, family: DashboardData, month: string) {
    const isPersonal = data.workspace.kind === 'personal';
    const months = new Set([
        ...data.months.map((item) => item.value),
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
                ...(spending.householdPlan && {
                    oneOff: spending.householdPlan.oneOff,
                    billsPaid: spending.householdPlan.paid,
                }),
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
