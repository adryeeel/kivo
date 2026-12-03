import type { Route } from 'next';
import { Expenses } from '@dashboard/expenses';
import { Balances } from '@dashboard/balances';
import { getBalances } from '@dashboard/finance';
import { formatMoney } from '@dashboard/finance';
import type { PaymentReview } from '@dashboard/routes';
import type { HouseholdShares } from '@dashboard/finance';
import { DashboardButtonLink } from '@dashboard/navigation';
import { GoalCard } from '@dashboard/goals/components/goal-card';
import type { Category, DashboardData } from '@dashboard/finance';
import { GoalHistory } from '@dashboard/goals/components/goal-history';
import { getMonthlySpending } from '@dashboard/helpers/monthly-spending';
import type { getMonthlyTaxNotices } from '@dashboard/income/helpers/income';
import { getContributionSummary, HouseholdContributions } from '@dashboard/contributions';

import { Card, CardTitle, CardHeader, CardAction, CardDescription } from '@kivo/ui/primitive/card';

import { DebtOverview } from './components/debt-overview';
import { IncomeOverview } from './components/income-overview';
import { MonthlyActivity } from './components/monthly-activity';
import { SpendingSummary } from './components/spending-summary';
import type { getDebtOverview } from './helpers/get-debt-overview';
import { CategoryBreakdown } from './components/category-breakdown';

interface OverviewLinks {
    expenses: Route;
    category: (category: Category) => Route;
    debts: Route;
    income: Route;
    balances: Route;
    goals: Route;
}

interface Props {
    data: DashboardData;
    debt?: ReturnType<typeof getDebtOverview>;
    taxes?: ReturnType<typeof getMonthlyTaxNotices>;
    shares: HouseholdShares;
    links: OverviewLinks;
    month: string;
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
    links,
    shares,
    onContribute,
    onContribution,
    onSplitExpense,
    onReviewPayment,
}: Props) {
    const isPersonal = data.workspace.kind === 'personal';
    const spending = getMonthlySpending(data, shares, month);
    const balance = isPersonal ? 0 : getBalances(data)[data.currentMemberId];

    const reviewDebt = (paymentMonth: string) =>
        onReviewPayment({ view: 'debts', month: paymentMonth });
    const reviewTax = (noticeId: string) => onReviewPayment({ noticeId, view: 'income' });
    const balanceLabel =
        balance > 0
            ? `You’re owed ${formatMoney(balance, data.workspace)}`
            : balance < 0
              ? `You owe ${formatMoney(-balance, data.workspace)}`
              : 'You’re settled up';

    return (
        <div className='grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(19rem,1fr)]'>
            <div className='flex min-w-0 flex-col gap-5'>
                <SpendingSummary data={data} spending={spending} budgetHref={links.expenses} />
                {!isPersonal && (
                    <Card size='sm' variant='outline' className='xl:hidden'>
                        <CardHeader>
                            <CardTitle as='h2'>Family balances</CardTitle>
                            <CardDescription>{balanceLabel} · All time</CardDescription>
                            <CardAction className='-mt-1 -mr-2'>
                                <DashboardButtonLink variant='ghost' href={links.balances}>
                                    View balances
                                </DashboardButtonLink>
                            </CardAction>
                        </CardHeader>
                    </Card>
                )}
                <Expenses
                    data={data}
                    month={month}
                    expanded={false}
                    viewAllHref={links.expenses}
                    onSplitExpense={onSplitExpense}
                />
                <MonthlyActivity data={data} shares={shares} month={month} />
            </div>
            <div className='flex min-w-0 flex-col gap-5'>
                {!isPersonal && data.goals[0] && (
                    <section aria-label='Shared goals'>
                        <GoalCard
                            goal={data.goals[0]}
                            workspace={data.workspace}
                            onContribute={onContribute}
                            viewAllHref={links.goals}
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
                            viewHref={links.income}
                            onReview={reviewTax}
                        />
                        <DebtOverview
                            data={data}
                            summary={debt}
                            viewHref={links.debts}
                            onReview={reviewDebt}
                        />
                    </>
                )}
                <CategoryBreakdown
                    data={data}
                    breakdown={spending.breakdown}
                    total={spending.total}
                    categoryHref={links.category}
                />
                {!isPersonal && (
                    <>
                        <div className='hidden xl:block'>
                            <Balances data={data} viewAllHref={links.balances} />
                        </div>
                        <HouseholdContributions
                            summary={getContributionSummary(data, month)}
                            onChange={onContribution}
                        />
                    </>
                )}
            </div>
        </div>
    );
}
