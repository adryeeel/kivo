import { Expenses } from '../expenses';
import { Balances } from '../balances';
import type { View } from '../../const/navigation';
import { GoalCard } from '../goals/components/goal-card';
import { HouseholdContributions } from '../contributions';
import { getMonthlySpending } from '../../helpers/monthly-spending';
import type { Hub, Category, DashboardData } from '../../helpers/finance';

import { DebtOverview } from './components/debt-overview';
import { IncomeOverview } from './components/income-overview';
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
            <SpendingSummary data={data} spending={spending} onBudget={viewBudget} />
            <div className='min-w-0 xl:col-start-1 xl:row-start-2'>
                <Expenses
                    data={data}
                    month={month}
                    expanded={false}
                    category={category}
                    onCategoryChange={onCategoryChange}
                    onViewAll={viewExpenses}
                />
            </div>
            <div className='min-w-0 xl:col-start-2 xl:row-start-1'>
                <CategoryBreakdown
                    data={data}
                    breakdown={spending.breakdown}
                    total={spending.total}
                    onSelect={onCategorySelect}
                />
            </div>
            <div className='flex min-w-0 flex-col gap-5 xl:col-start-2 xl:row-start-2'>
                {isPersonal && <DebtOverview data={data} onView={viewDebts} />}
                {isPersonal ? (
                    <IncomeOverview
                        data={data}
                        month={month}
                        onView={viewIncome}
                        onFamily={viewFamilyExpenses}
                    />
                ) : (
                    <Balances data={data} onViewAll={viewBalances} />
                )}
            </div>
            {!isPersonal && (
                <div className='grid grid-cols-1 gap-5 md:grid-cols-2 xl:col-span-2'>
                    <HouseholdContributions data={data} month={month} onChange={onContribution} />
                    {data.goals[0] && (
                        <section aria-label='Shared goals' className='h-full'>
                            <GoalCard
                                goal={data.goals[0]}
                                workspace={data.workspace}
                                onContribute={onContribute}
                                onViewAll={viewGoals}
                            />
                        </section>
                    )}
                </div>
            )}
        </div>
    );
}
