import { Button } from '@kivo/ui/primitive/button';
import { Card, CardTitle, CardHeader, CardAction, CardDescription } from '@kivo/ui/primitive/card';

import { Expenses } from '@/parts/dashboard/features/expenses';
import { Balances } from '@/parts/dashboard/features/balances';
import { formatMoney } from '@/parts/dashboard/helpers/finance';
import type { View, PaymentReview } from '@/parts/dashboard/const/navigation';
import { getMonthlySpending } from '@/parts/dashboard/helpers/monthly-spending';
import { GoalCard } from '@/parts/dashboard/features/goals/components/goal-card';
import type { Category, DashboardData } from '@/parts/dashboard/helpers/finance';
import { HouseholdContributions } from '@/parts/dashboard/features/contributions';
import { GoalHistory } from '@/parts/dashboard/features/goals/components/goal-history';
import type { getMonthlyTaxNotices } from '@/parts/dashboard/features/income/helpers/income';

import { DebtOverview } from './components/debt-overview';
import { IncomeOverview } from './components/income-overview';
import { MonthlyActivity } from './components/monthly-activity';
import { SpendingSummary } from './components/spending-summary';
import type { getDebtOverview } from './helpers/get-debt-overview';
import { CategoryBreakdown } from './components/category-breakdown';

interface Props {
    data: DashboardData;
    debt?: ReturnType<typeof getDebtOverview>;
    taxes?: ReturnType<typeof getMonthlyTaxNotices>;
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
    debt,
    taxes,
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
    const isPersonal = data.workspace.kind === 'personal';
    const spending = getMonthlySpending(data, family, month);
    const viewExpenses = () => onNavigate('expenses');
    const viewDebts = () => onNavigate('debts');
    const viewIncome = () => onNavigate('income');
    const viewBalances = () => onNavigate('balances');
    const viewGoals = () => onNavigate('goals');

    const reviewDebt = (paymentMonth: string) =>
        onReviewPayment({ view: 'debts', month: paymentMonth });
    const reviewTax = (noticeId: string) => onReviewPayment({ noticeId, view: 'income' });
    const balanceLabel =
        spending.balance > 0
            ? `You’re owed ${formatMoney(spending.balance, data.workspace)}`
            : spending.balance < 0
              ? `You owe ${formatMoney(-spending.balance, data.workspace)}`
              : 'You’re settled up';

    return (
        <div className='grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(19rem,1fr)]'>
            <div className='flex min-w-0 flex-col gap-5'>
                <SpendingSummary data={data} spending={spending} onBudget={viewExpenses} />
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
