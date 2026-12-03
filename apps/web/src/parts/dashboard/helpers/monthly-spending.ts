import type { HouseholdShares } from '@dashboard/finance';
import { categories, shiftMonth } from '@dashboard/finance';
import type { Expense, DashboardData } from '@dashboard/finance';

import { getHouseholdPlan } from './household-plan';

export function getPreviousMonth(month: string) {
    return shiftMonth(month, -1);
}

export function getMonthExpenses(expenses: Expense[], month: string) {
    return expenses
        .filter((expense) => expense.date.startsWith(`${month}-`))
        .toSorted((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
}

function categoryTotals(expenses: Expense[], amountOf: (expense: Expense) => number) {
    const totals: Partial<Record<Expense['category'], number>> = {};
    for (const expense of expenses) {
        totals[expense.category] = (totals[expense.category] ?? 0) + amountOf(expense);
    }
    return totals;
}

function rankCategories(totals: Partial<Record<Expense['category'], number>>) {
    return categories
        .map((name) => ({ name, amount: totals[name] ?? 0 }))
        .filter(({ amount }) => amount > 0)
        .toSorted((a, b) => b.amount - a.amount);
}

export function getExpenseBreakdown(expenses: Expense[]) {
    return rankCategories(categoryTotals(expenses, (expense) => expense.amountMinor));
}

export function getMonthlySpending(data: DashboardData, shares: HouseholdShares, month: string) {
    const isPersonal = data.workspace.kind === 'personal';
    const currentExpenses = getMonthExpenses(data.expenses, month);
    const previousMonth = getPreviousMonth(month);
    const previousExpenses = data.expenses.filter((expense) =>
        expense.date.startsWith(previousMonth),
    );
    const total = currentExpenses.reduce((sum, expense) => sum + expense.amountMinor, 0);
    const previousTotal = previousExpenses.reduce((sum, expense) => sum + expense.amountMinor, 0);
    const familyShares = isPersonal ? (shares[month] ?? {}) : {};
    const yourShare = isPersonal
        ? Object.values(familyShares).reduce((sum, amount) => sum + amount, 0)
        : currentExpenses.reduce(
              (sum, expense) =>
                  sum +
                  (expense.shares.find(({ memberId }) => memberId === data.currentMemberId)
                      ?.amountMinor ?? 0),
              0,
          );
    const householdPlan = !isPersonal && data.recurringBills ? getHouseholdPlan(data, month) : null;
    const budget =
        householdPlan?.planned ??
        data.months.find((item) => item.value === month)?.budgetMinor ??
        0;
    const budgetSpent = isPersonal ? total + yourShare : total;
    const remaining = householdPlan?.due ?? budget - budgetSpent;
    const totals = categoryTotals(currentExpenses, (expense) => expense.amountMinor);
    const breakdown = rankCategories(totals);
    const budgetBreakdown = isPersonal
        ? rankCategories(
              Object.fromEntries(
                  categories.map((name) => [name, (totals[name] ?? 0) + (familyShares[name] ?? 0)]),
              ),
          )
        : breakdown;

    return {
        total,
        budget,
        yourShare,
        remaining,
        breakdown,
        budgetSpent,
        householdPlan,
        previousTotal,
        currentExpenses,
        budgetBreakdown,
    };
}
