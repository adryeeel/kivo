import { Expenses } from '../expenses';
import { Balances } from '../balances';
import type { View } from '../../const/navigation';
import { GoalCard } from '../goals/components/goal-card';
import { HouseholdContributions } from '../contributions';
import { GoalHistory } from '../goals/components/goal-history';
import { getMonthlySpending } from '../../helpers/monthly-spending';
import type { Hub, Category, DashboardData } from '../../helpers/finance';

import { DebtOverview } from './components/debt-overview';
import { IncomeOverview } from './components/income-overview';
import { MonthlyActivity } from './components/monthly-activity';
import { SpendingSummary } from './components/spending-summary';
import { CategoryBreakdown } from './components/category-breakdown';

interface Props {
    data: DashboardData;
    family: DashboardData;
    month: string;
    category: Category | 'all';
    onCategoryChange: (category: Category | 'all') => void;
    onCategorySelect: (category: Category) => void;
    onNavigate: (view: View) => void;
    onNavigateHub: (hub: Hub, view: View) => void;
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
    onNavigateHub,
    onContribution,
    onSplitExpense,
    onCategoryChange,
    onCategorySelect,
}: Props) {
    const isPersonal = data.workspace.kind === 'personal';
    const spending = getMonthlySpending(data, family, month);
    const viewBudget = () => onNavigate('budget');
    const viewExpenses = () => onNavigate('expenses');
    const viewDebts = () => onNavigate('debts');
    const viewIncome = () => onNavigate('income');
    const viewFamilyExpenses = () => onNavigateHub('family', 'expenses');
    const viewBalances = () => onNavigate('balances');
    const viewGoals = () => onNavigate('goals');

    return (
        <div className='grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(19rem,1fr)]'>
            <div className='flex min-w-0 flex-col gap-5'>
                <SpendingSummary data={data} spending={spending} onBudget={viewBudget} />
                <MonthlyActivity data={data} family={family} month={month} />
                <Expenses
                    data={data}
                    month={month}
                    expanded={false}
                    category={category}
                    onCategoryChange={onCategoryChange}
                    onViewAll={viewExpenses}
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
                            onViewAll={viewGoals}
                        >
                            <GoalHistory goal={data.goals[0]} workspace={data.workspace} />
                        </GoalCard>
                    </section>
                )}
                <CategoryBreakdown
                    data={data}
                    breakdown={spending.breakdown}
                    total={spending.total}
                    onSelect={onCategorySelect}
                />
                {isPersonal ? (
                    <>
                        <DebtOverview data={data} onView={viewDebts} />
                        <IncomeOverview
                            data={data}
                            month={month}
                            onView={viewIncome}
                            onFamily={viewFamilyExpenses}
                        />
                    </>
                ) : (
                    <>
                        <Balances data={data} onViewAll={viewBalances} />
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
