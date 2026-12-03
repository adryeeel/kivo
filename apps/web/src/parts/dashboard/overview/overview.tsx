import type { Route } from 'next';
import { Expenses } from '@dashboard/expenses';
import { Balances } from '@dashboard/balances';
import { GoalCard, GoalHistory } from '@dashboard/goals';
import { getMonthlySpending } from '@dashboard/helpers/monthly-spending';
import type { Category, DashboardData, HouseholdShares } from '@dashboard/finance';
import { getContributionSummary, HouseholdContributions } from '@dashboard/contributions';

import { DebtOverview } from './components/debt-overview';
import { IncomeOverview } from './components/income-overview';
import { MonthlyActivity } from './components/monthly-activity';
import { SpendingSummary } from './components/spending-summary';
import { CategoryBreakdown } from './components/category-breakdown';

export interface OverviewLinks {
    budget: Route;
    expenses: Route;
    category: (category: Category) => Route;
    debts: Route;
    income: Route;
    family: Route;
    balances: Route;
    goals: Route;
}

interface Props {
    data: DashboardData;
    shares: HouseholdShares;
    month: string;
    links: OverviewLinks;
    onContribution: (amountMinor: number) => void;
    onContribute: (goalId: string, amountMinor: number) => void;
    onSplitExpense?: (id: string, members: string[]) => void;
}

export function Overview({
    data,
    month,
    links,
    shares,
    onContribute,
    onContribution,
    onSplitExpense,
}: Props) {
    const isPersonal = data.workspace.kind === 'personal';
    const spending = getMonthlySpending(data, shares, month);

    return (
        <div className='grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(19rem,1fr)]'>
            <div className='flex min-w-0 flex-col gap-5'>
                <SpendingSummary data={data} spending={spending} budgetHref={links.budget} />
                <MonthlyActivity data={data} shares={shares} month={month} />
                <Expenses
                    data={data}
                    month={month}
                    expanded={false}
                    viewAllHref={links.expenses}
                    onSplitExpense={onSplitExpense}
                />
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
                <CategoryBreakdown
                    data={data}
                    breakdown={spending.breakdown}
                    total={spending.total}
                    categoryHref={links.category}
                />
                {isPersonal ? (
                    <>
                        <DebtOverview data={data} viewHref={links.debts} />
                        <IncomeOverview
                            data={data}
                            month={month}
                            viewHref={links.income}
                            familyHref={links.family}
                        />
                    </>
                ) : (
                    <>
                        <Balances data={data} viewAllHref={links.balances} />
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
