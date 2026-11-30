import { useState } from 'react';

import type { View } from '../const/navigation';
import type { RecurringBill } from '../helpers/finance';
import { equalShares, formatMoney } from '../helpers/finance';
import { recordTaxPayment } from '../features/income/helpers/income';
import type { Debt, DebtPlan } from '../features/debts/helpers/debt';
import { recordGoalSaving } from '../features/goals/helpers/record-goal-saving';
import type { Income, TaxNotice, TaxPayment } from '../features/income/helpers/income';
import type { Hub, Goal, Expense, Category, DashboardSnapshot } from '../helpers/finance';

export function useDashboard(initialData: DashboardSnapshot) {
    // shortcut: preview changes live in memory; replace local writes with API mutations before production.
    const [spaces, setSpaces] = useState(initialData);
    const [hub, setHub] = useState<Hub>('family');
    const data = spaces[hub];
    const isPersonal = hub === 'personal';
    const [month, setMonth] = useState(initialData.family.asOf.slice(0, 7));
    const [view, setView] = useState<View>('overview');
    const [category, setCategory] = useState<Category | 'all'>('all');
    const [notice, setNotice] = useState('');

    const navigateHub = (nextHub: Hub, nextView: View) => {
        setHub(nextHub);
        setView(nextHub === 'family' && nextView === 'budget' ? 'expenses' : nextView);
        setCategory('all');
        if (nextHub !== hub) {
            setNotice('');
            setMonth(spaces[nextHub].asOf.slice(0, 7));
        }
        window.scrollTo({ top: 0 });
    };
    const navigate = (next: View) => {
        setView(hub === 'family' && next === 'budget' ? 'expenses' : next);
        setCategory('all');
        window.scrollTo({ top: 0 });
    };
    const saveExpense = (expense: Expense) => {
        setSpaces((current) => ({
            ...current,
            [hub]: { ...current[hub], expenses: [expense, ...current[hub].expenses] },
        }));
        setMonth(expense.date.slice(0, 7));
        setView('expenses');
        setCategory('all');
        setNotice(`Added “${expense.description}”. Sample changes reset on reload.`);
    };
    const saveBill = (bill: RecurringBill) => {
        setSpaces((current) => ({
            ...current,
            family: {
                ...current.family,
                recurringBills: [...(current.family.recurringBills ?? []), bill],
            },
        }));
    };
    const recordBillPayment = (expense: Expense) => {
        const bill = expense.bill;
        if (!bill) return;
        setSpaces((current) => {
            if (
                current.family.expenses.some(
                    (item) => item.bill?.id === bill.id && item.bill.month === bill.month,
                )
            ) {
                return current;
            }
            return {
                ...current,
                family: { ...current.family, expenses: [expense, ...current.family.expenses] },
            };
        });
    };
    const splitExpense = (id: string, participants: string[]) => {
        setSpaces((current) => {
            const family = current.family;
            const memberIds = family.members
                .map(({ id }) => id)
                .filter((id) => participants.includes(id));
            if (!memberIds.length) return current;
            return {
                ...current,
                family: {
                    ...family,
                    expenses: family.expenses.map((expense) => {
                        if (expense.id !== id || !expense.splitPending) return expense;
                        return {
                            ...expense,
                            splitPending: undefined,
                            shares: equalShares(expense.amountMinor, memberIds),
                        };
                    }),
                },
            };
        });
    };
    const saveDebt = (debt: Debt) => {
        setSpaces((current) => ({
            ...current,
            personal: {
                ...current.personal,
                debts: current.personal.debts.some((item) => item.id === debt.id)
                    ? current.personal.debts.map((item) => (item.id === debt.id ? debt : item))
                    : [...current.personal.debts, debt],
            },
        }));
        setNotice(`Saved “${debt.name}”. Sample changes reset on reload.`);
    };
    const saveDebtPlan = (plan: DebtPlan) => {
        setSpaces((current) => ({ ...current, personal: { ...current.personal, debtPlan: plan } }));
    };
    const saveIncome = (income: Income) => {
        setSpaces((current) => ({
            ...current,
            personal: {
                ...current.personal,
                income: current.personal.income.some((item) => item.id === income.id)
                    ? current.personal.income.map((item) => (item.id === income.id ? income : item))
                    : [income, ...current.personal.income],
            },
        }));
        setMonth(income.date.slice(0, 7));
        setNotice('Private income saved. Sample changes reset on reload.');
    };
    const saveTaxNotice = (taxNotice: TaxNotice) => {
        setSpaces((current) => ({
            ...current,
            personal: {
                ...current.personal,
                taxNotices: [...current.personal.taxNotices, taxNotice],
            },
        }));
        setNotice('Private tax notice saved. Sample changes reset on reload.');
    };
    const saveTaxPayment = (noticeId: string, payment: TaxPayment) => {
        setSpaces((current) => ({
            ...current,
            personal: {
                ...current.personal,
                taxNotices: current.personal.taxNotices.map((item) =>
                    item.id === noticeId
                        ? recordTaxPayment(item, payment, current.personal.asOf)
                        : item,
                ),
            },
        }));
        setNotice('Tax payment recorded in the sample tracker. No money was moved.');
    };
    const saveContribution = (amountMinor: number) => {
        setSpaces((current) => ({
            ...current,
            family: {
                ...current.family,
                contributions: [
                    ...current.family.contributions.filter(
                        (item) =>
                            item.month !== month ||
                            item.memberId !== current.family.currentMemberId,
                    ),
                    { month, amountMinor, memberId: current.family.currentMemberId },
                ],
            },
        }));
        setNotice(
            'Your agreed contribution is shared with the family. Income and taxes stay private.',
        );
    };
    const saveGoal = (goal: Goal) => {
        setSpaces((current) => ({
            ...current,
            family: { ...current.family, goals: [...current.family.goals, goal] },
        }));
        setNotice(`Added “${goal.name}”. Sample changes reset on reload.`);
    };
    const contribute = (goalId: string, amountMinor: number) => {
        setSpaces((current) => ({
            ...current,
            [hub]: {
                ...current[hub],
                goals: current[hub].goals.map((goal) =>
                    goal.id === goalId
                        ? recordGoalSaving(goal, amountMinor, current[hub].asOf.slice(0, 7))
                        : goal,
                ),
            },
        }));
        setNotice(
            `${formatMoney(amountMinor, data.workspace)} marked saved. Sample changes reset on reload.`,
        );
    };

    const changeMonth = (value: string) => {
        setMonth(value);
        setCategory('all');
    };
    const selectCategory = (name: Category) => {
        navigate('expenses');
        setCategory(name);
    };
    const reset = () => {
        setSpaces(initialData);
        setMonth(initialData[hub].asOf.slice(0, 7));
        setNotice('Sample data reset.');
    };

    return {
        hub,
        data,
        view,
        month,
        reset,
        spaces,
        notice,
        category,
        navigate,
        saveDebt,
        saveGoal,
        saveBill,
        isPersonal,
        saveIncome,
        contribute,
        navigateHub,
        changeMonth,
        setCategory,
        saveExpense,
        splitExpense,
        saveDebtPlan,
        saveTaxNotice,
        selectCategory,
        saveTaxPayment,
        saveContribution,
        recordBillPayment,
    };
}
