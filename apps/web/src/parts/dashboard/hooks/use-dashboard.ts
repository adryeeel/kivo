import { useState } from 'react';

import type { RecurringBill } from '@/parts/dashboard/helpers/finance';
import { equalShares, formatMoney } from '@/parts/dashboard/helpers/finance';
import type { View, PaymentReview } from '@/parts/dashboard/const/navigation';
import type { Debt, DebtPlanUpdate } from '@/parts/dashboard/features/debts/helpers/debt';
import { isBillActive, changeRecurringBill } from '@/parts/dashboard/helpers/household-plan';
import { getDashboardNotifications } from '@/parts/dashboard/helpers/dashboard-notifications';
import { recordGoalSaving } from '@/parts/dashboard/features/goals/helpers/record-goal-saving';
import { getDebtOverview } from '@/parts/dashboard/features/overview/helpers/get-debt-overview';
import type {
    Income,
    TaxNotice,
    TaxPayment,
} from '@/parts/dashboard/features/income/helpers/income';
import {
    recordTaxPayment,
    getMonthlyTaxNotices,
} from '@/parts/dashboard/features/income/helpers/income';
import type {
    Hub,
    Goal,
    Expense,
    Category,
    DashboardData,
    DashboardSnapshot,
} from '@/parts/dashboard/helpers/finance';

function upsert<T extends { id: string }>(items: T[], item: T, addAtEnd = false) {
    const index = items.findIndex(({ id }) => id === item.id);
    if (index !== -1) return items.with(index, item);
    return addAtEnd ? [...items, item] : [item, ...items];
}

export function useDashboard(initialData: DashboardSnapshot) {
    // shortcut: preview changes live in memory; replace local writes with API mutations before production.
    const [spaces, setSpaces] = useState(initialData);
    const [hub, setHub] = useState<Hub>('family');
    const data = spaces[hub];
    const isPersonal = hub === 'personal';
    const [currentMonth] = useState(() => new Date().toISOString().slice(0, 7));
    const [month, setMonth] = useState(initialData.family.asOf.slice(0, 7));
    const [paymentReview, setPaymentReview] = useState<PaymentReview & { revision: number }>();
    const [view, setView] = useState<View>('overview');
    const [category, setCategory] = useState<Category | 'all'>('all');
    const [notice, setNotice] = useState('');

    const updateSpace = (key: Hub, update: (space: DashboardData) => DashboardData) => {
        setSpaces((current) => {
            const next = update(current[key]);
            return next === current[key] ? current : { ...current, [key]: next };
        });
    };
    const navigateHub = (nextHub: Hub, nextView: View, review?: PaymentReview) => {
        setHub(nextHub);
        setPaymentReview((previous) =>
            review ? { ...review, revision: (previous?.revision ?? 0) + 1 } : undefined,
        );
        setView(nextView);
        setCategory('all');
        if (nextHub !== hub) {
            setNotice('');
            setMonth(spaces[nextHub].asOf.slice(0, 7));
        }
        window.scrollTo({ top: 0 });
    };
    const navigate = (next: View) => navigateHub(hub, next);
    const reviewPayment = (review: PaymentReview) => navigateHub('personal', review.view, review);
    const saveExpense = (expense: Expense) => {
        updateSpace(hub, (space) => ({ ...space, expenses: [expense, ...space.expenses] }));
        setMonth(expense.date.slice(0, 7));
        setView('expenses');
        setCategory('all');
        setNotice(`Added “${expense.description}”. Sample changes reset on reload.`);
    };
    const saveBill = (bill: RecurringBill) => {
        updateSpace('family', (space) => ({
            ...space,
            recurringBills: [...(space.recurringBills ?? []), bill],
        }));
    };
    const changeBill = (id: string, month: string, replacement?: RecurringBill) => {
        updateSpace('family', (space) => changeRecurringBill(space, id, month, replacement));
    };
    const recordBillPayment = (expense: Expense) => {
        const bill = expense.bill;
        if (!bill) return;

        updateSpace('family', (space) => {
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
        updateSpace('family', (space) => {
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
    const saveDebt = (debt: Debt) => {
        updateSpace('personal', (space) => ({
            ...space,
            debts: upsert(space.debts, debt, true),
        }));
        setNotice(`Saved “${debt.name}”. Sample changes reset on reload.`);
    };
    const saveDebtPlan = (update: DebtPlanUpdate) => {
        updateSpace('personal', (space) => ({ ...space, debtPlan: update(space.debtPlan) }));
    };
    const saveIncome = (income: Income) => {
        updateSpace('personal', (space) => ({ ...space, income: upsert(space.income, income) }));
        setMonth(income.date.slice(0, 7));
        setNotice('Private income saved. Sample changes reset on reload.');
    };
    const saveTaxNotice = (taxNotice: TaxNotice) => {
        updateSpace('personal', (space) => ({
            ...space,
            taxNotices: [...space.taxNotices, taxNotice],
        }));
        setNotice('Private tax notice saved. Sample changes reset on reload.');
    };
    const saveTaxPayment = (noticeId: string, payment: TaxPayment) => {
        updateSpace('personal', (space) => ({
            ...space,
            taxNotices: space.taxNotices.map((item) =>
                item.id === noticeId ? recordTaxPayment(item, payment, space.asOf) : item,
            ),
        }));
        setNotice('Tax payment recorded in the sample tracker. No money was moved.');
    };
    const saveContribution = (amountMinor: number) => {
        updateSpace('family', (space) => ({
            ...space,
            contributions: [
                ...space.contributions.filter(
                    (item) => item.month !== month || item.memberId !== space.currentMemberId,
                ),
                { month, amountMinor, memberId: space.currentMemberId },
            ],
        }));
        setNotice(
            'Your agreed contribution is shared with the family. Income and taxes stay private.',
        );
    };
    const saveGoal = (goal: Goal) => {
        updateSpace(hub, (space) => ({ ...space, goals: [...space.goals, goal] }));
        setNotice(`Added “${goal.name}”. Sample changes reset on reload.`);
    };
    const contribute = (goalId: string, amountMinor: number) => {
        updateSpace(hub, (space) => ({
            ...space,
            goals: space.goals.map((goal) =>
                goal.id === goalId
                    ? recordGoalSaving(goal, amountMinor, space.asOf.slice(0, 7))
                    : goal,
            ),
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

    const debt = isPersonal ? getDebtOverview(data, currentMonth) : undefined;
    const taxes = isPersonal ? getMonthlyTaxNotices(data.taxNotices, month, data.asOf) : undefined;
    const notifications = getDashboardNotifications({
        data,
        debt,
        month,
        taxes,
        navigate,
        reviewPayment,
    });

    return {
        hub,
        debt,
        data,
        view,
        taxes,
        month,
        reset,
        spaces,
        notice,
        category,
        navigate,
        saveDebt,
        saveGoal,
        saveBill,
        changeBill,
        isPersonal,
        saveIncome,
        contribute,
        navigateHub,
        changeMonth,
        setCategory,
        saveExpense,
        splitExpense,
        saveDebtPlan,
        notifications,
        saveTaxNotice,
        paymentReview,
        reviewPayment,
        selectCategory,
        saveTaxPayment,
        saveContribution,
        recordBillPayment,
    };
}
