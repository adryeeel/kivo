import { categories, getBalances } from './finance';
import { getHouseholdPlan } from './household-plan';
import type { Expense, DashboardData } from './finance';

export function getPreviousMonth(month: string) {
    const date = new Date(`${month}-01T12:00:00Z`);
    date.setUTCMonth(date.getUTCMonth() - 1);
    return date.toISOString().slice(0, 7);
}

export function getMonthExpenses(expenses: Expense[], month: string) {
    return expenses
        .filter((expense) => expense.date.startsWith(`${month}-`))
        .toSorted((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
}

export function getMonthlySpending(data: DashboardData, family: DashboardData, month: string) {
    const isPersonal = data.workspace.kind === 'personal';
    const currentExpenses = getMonthExpenses(data.expenses, month);
    const previousMonth = getPreviousMonth(month);
    const previousExpenses = data.expenses.filter((expense) =>
        expense.date.startsWith(previousMonth),
    );
    const total = currentExpenses.reduce((sum, expense) => sum + expense.amountMinor, 0);
    const previousTotal = previousExpenses.reduce((sum, expense) => sum + expense.amountMinor, 0);
    const familyExpenses = family.expenses.filter((expense) => expense.date.startsWith(month));
    const yourShare = (isPersonal ? familyExpenses : currentExpenses).reduce(
        (sum, expense) =>
            sum +
            (expense.shares.find((share) => share.memberId === data.currentMemberId)?.amountMinor ??
                0),
        0,
    );
    const balance = isPersonal ? 0 : getBalances(data)[data.currentMemberId];
    const householdPlan = !isPersonal && data.recurringBills ? getHouseholdPlan(data, month) : null;
    const budget =
        householdPlan?.planned ??
        data.months.find((item) => item.value === month)?.budgetMinor ??
        0;
    const budgetSpent = isPersonal ? total + yourShare : total;
    const remaining = householdPlan?.due ?? budget - budgetSpent;
    const breakdown = categories
        .map((name) => ({
            name,
            amount: currentExpenses
                .filter((expense) => expense.category === name)
                .reduce((sum, expense) => sum + expense.amountMinor, 0),
        }))
        .filter((item) => item.amount > 0)
        .toSorted((a, b) => b.amount - a.amount);

    const budgetBreakdown = isPersonal
        ? categories
              .map((name) => ({
                  name,
                  amount:
                      currentExpenses
                          .filter((expense) => expense.category === name)
                          .reduce((sum, expense) => sum + expense.amountMinor, 0) +
                      familyExpenses
                          .filter((expense) => expense.category === name)
                          .reduce(
                              (sum, expense) =>
                                  sum +
                                  (expense.shares.find(
                                      (share) => share.memberId === data.currentMemberId,
                                  )?.amountMinor ?? 0),
                              0,
                          ),
              }))
              .filter((item) => item.amount > 0)
              .toSorted((a, b) => b.amount - a.amount)
        : breakdown;

    return {
        total,
        budget,
        balance,
        yourShare,
        remaining,
        breakdown,
        budgetSpent,
        householdPlan,
        previousTotal,
        currentExpenses,
        budgetBreakdown,
        previousExpenses,
    };
}
