import { useState } from 'react';

import { Button } from '@kivo/ui/primitive/button';
import { Card, CardTitle, CardHeader, CardAction, CardDescription } from '@kivo/ui/primitive/card';

import { Expenses } from '../expenses';
import { Balances } from '../balances';
import { GoalCard } from '../goals/components/goal-card';
import { HouseholdContributions } from '../contributions';
import { GoalHistory } from '../goals/components/goal-history';
import { getMonthlyTaxNotices } from '../income/helpers/income';
import { formatMoney, formatMonth } from '../../helpers/finance';
import type { View, PaymentReview } from '../../const/navigation';
import { getMonthlySpending } from '../../helpers/monthly-spending';
import type { Category, DashboardData } from '../../helpers/finance';

import { DebtOverview } from './components/debt-overview';
import { IncomeOverview } from './components/income-overview';
import { getDebtOverview } from './helpers/get-debt-overview';
import { MonthlyActivity } from './components/monthly-activity';
import { SpendingSummary } from './components/spending-summary';
import { CategoryBreakdown } from './components/category-breakdown';
import { OverviewNotifications } from './components/overview-notifications';
import type { OverviewNotification } from './components/overview-notifications';

interface Props {
    data: DashboardData;
    family: DashboardData;
    month: string;
    category: Category | 'all';
    onCategoryChange: (category: Category | 'all') => void;
    onCategorySelect: (category: Category) => void;
    onNavigate: (view: View) => void;
    onReviewPayment: (review: PaymentReview) => void;
    onContribution: (amountMinor: number) => void;
    onContribute: (goalId: string, amountMinor: number) => void;
    onSplitExpense?: (id: string, members: string[]) => void;
}

export function Overview({
    data,
    month,
    family,
    category,
    onNavigate,
    onContribute,
    onContribution,
    onSplitExpense,
    onReviewPayment,
    onCategoryChange,
    onCategorySelect,
}: Props) {
    const [currentMonth] = useState(() => new Date().toISOString().slice(0, 7));
    const isPersonal = data.workspace.kind === 'personal';
    const spending = getMonthlySpending(data, family, month);
    const viewBudget = () => onNavigate('budget');
    const viewExpenses = () => onNavigate('expenses');
    const viewDebts = () => onNavigate('debts');
    const viewIncome = () => onNavigate('income');
    const viewBalances = () => onNavigate('balances');
    const viewGoals = () => onNavigate('goals');

    const monthLabel = (value: string) => formatMonth(value, data.workspace.locale);
    const money = (amount: number) => formatMoney(amount, data.workspace);
    const debt = isPersonal ? getDebtOverview(data, currentMonth) : undefined;
    const taxes = isPersonal ? getMonthlyTaxNotices(data.taxNotices, month, data.asOf) : undefined;
    const next = debt?.next;
    const reviewDebt = (paymentMonth: string) =>
        onReviewPayment({ view: 'debts', month: paymentMonth });
    const reviewTax = (noticeId: string) => onReviewPayment({ noticeId, view: 'income' });
    const bills = spending.householdPlan;
    const notifications: OverviewNotification[] = [];

    if (next && (next.status === 'due' || next.status === 'overdue')) {
        const overdue = next.status === 'overdue';
        notifications.push({
            overdue,
            action: 'Review debt payments',
            onReview: () => reviewDebt(next.month),
            title: overdue ? 'Debt payment overdue' : 'Debt payment due',
            detail: `${monthLabel(next.month)} · ${money(next.paymentMinor)} still to pay`,
        });
    }
    if (taxes?.firstOutstanding) {
        const { id } = taxes.firstOutstanding;
        notifications.push({
            overdue: taxes.overdue,
            action: 'Review tax notices',
            onReview: () => reviewTax(id),
            detail: `${monthLabel(month)} · ${money(taxes.due)} still to pay`,
            title: taxes.overdue ? 'Overdue tax notices' : 'Unpaid tax notices',
        });
    }
    if (bills && bills.due > 0) {
        const overdue = bills.bills.some(({ payment, dueDate }) => !payment && dueDate < data.asOf);
        notifications.push({
            overdue,
            onReview: viewExpenses,
            action: 'Review household bills',
            detail: `${monthLabel(month)} · ${money(bills.due)} still to pay`,
            title: overdue ? 'Overdue household bills' : 'Unpaid household bills',
        });
    }
    notifications.sort((a, b) => Number(b.overdue) - Number(a.overdue));

    const balanceLabel =
        spending.balance > 0
            ? `You’re owed ${formatMoney(spending.balance, data.workspace)}`
            : spending.balance < 0
              ? `You owe ${formatMoney(-spending.balance, data.workspace)}`
              : 'You’re settled up';

    return (
        <div className='grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(19rem,1fr)]'>
            <div className='flex min-w-0 flex-col gap-5'>
                <SpendingSummary data={data} spending={spending} onBudget={viewBudget} />
                {!isPersonal && (
                    <Card size='sm' variant='outline' className='xl:hidden'>
                        <CardHeader>
                            <CardTitle as='h2'>Family balances</CardTitle>
                            <CardDescription>{balanceLabel} · All time</CardDescription>
                            <CardAction className='-mt-1 -mr-2'>
                                <Button variant='ghost' onClick={viewBalances}>
                                    View balances
                                </Button>
                            </CardAction>
                        </CardHeader>
                    </Card>
                )}
                <OverviewNotifications items={notifications} />
                <Expenses
                    data={data}
                    month={month}
                    expanded={false}
                    category={category}
                    onCategoryChange={onCategoryChange}
                    onViewAll={viewExpenses}
                    onSplitExpense={onSplitExpense}
                />
                <MonthlyActivity data={data} family={family} month={month} />
            </div>
            <div className='flex min-w-0 flex-col gap-5'>
                {!isPersonal && data.goals[0] && (
                    <section aria-label='Shared goals'>
                        <GoalCard
                            goal={data.goals[0]}
                            workspace={data.workspace}
                            onContribute={onContribute}
                            onViewAll={viewGoals}
                        >
                            <GoalHistory goal={data.goals[0]} workspace={data.workspace} />
                        </GoalCard>
                    </section>
                )}
                {debt && taxes && (
                    <>
                        <IncomeOverview
                            data={data}
                            month={month}
                            taxNotices={taxes}
                            onView={viewIncome}
                            onReview={reviewTax}
                        />
                        <DebtOverview
                            data={data}
                            summary={debt}
                            onView={viewDebts}
                            onReview={reviewDebt}
                        />
                    </>
                )}
                <CategoryBreakdown
                    data={data}
                    breakdown={spending.breakdown}
                    total={spending.total}
                    onSelect={onCategorySelect}
                />
                {!isPersonal && (
                    <>
                        <div className='hidden xl:block'>
                            <Balances data={data} onViewAll={viewBalances} />
                        </div>
                        <HouseholdContributions
                            data={data}
                            month={month}
                            onChange={onContribution}
                        />
                    </>
                )}
            </div>
        </div>
    );
}
