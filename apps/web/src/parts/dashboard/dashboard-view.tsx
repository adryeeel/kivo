import { useId } from 'react';

import { Debts } from './features/debts';
import { Goals } from './features/goals';
import { Budget } from './features/budget';
import type { View } from './const/navigation';
import { Overview } from './features/overview';
import { Expenses } from './features/expenses';
import { Insights } from './features/insights';
import { Balances } from './features/balances';
import { navigation } from './const/navigation';
import { IncomeAndTaxes } from './features/income';
import type { useDashboard } from './hooks/use-dashboard';
import { HouseholdContributions } from './features/contributions';
import { RecurringBills } from './features/household-spending/recurring-bills';

const sectionHeadings: Record<View, string> = {
    balances: 'Who owes what',
    debts: 'Repayment and balances',
    income: 'Income and commitments',
    expenses: 'Spending and activity',
    goals: 'Working toward, together',
    budget: 'Your plan for the month',
    insights: 'Where your money goes',
    overview: 'This month at a glance',
};

interface Props {
    dashboard: ReturnType<typeof useDashboard>;
}

export function DashboardView({ dashboard }: Props) {
    const {
        data,
        view,
        month,
        spaces,
        category,
        navigate,
        saveDebt,
        saveBill,
        changeBill,
        isPersonal,
        saveIncome,
        contribute,
        navigateHub,
        setCategory,
        saveDebtPlan,
        splitExpense,
        saveTaxNotice,
        selectCategory,
        saveTaxPayment,
        saveContribution,
        recordBillPayment,
    } = dashboard;

    const sectionId = useId();
    const Icon = navigation.find((item) => item.id === view)?.icon;
    const sectionHeading =
        view === 'expenses' && !isPersonal ? 'Bills and spending' : sectionHeadings[view];

    const viewExpenses = () => navigate('expenses');
    const viewBalances = () => navigate('balances');

    return (
        <section aria-labelledby={sectionId} className='flex min-w-0 flex-col gap-4'>
            <h2
                id={sectionId}
                className='font-heading flex items-center gap-2 text-lg leading-snug font-semibold'
            >
                {Icon && <Icon aria-hidden='true' className='text-primary size-5 shrink-0' />}
                {sectionHeading}
            </h2>
            {view === 'overview' && (
                <Overview
                    data={data}
                    family={spaces.family}
                    month={month}
                    category={category}
                    onCategoryChange={setCategory}
                    onCategorySelect={selectCategory}
                    onNavigate={navigate}
                    onNavigateHub={navigateHub}
                    onContribution={saveContribution}
                    onContribute={contribute}
                    onSplitExpense={splitExpense}
                />
            )}
            {view === 'expenses' && (
                <div className='grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(19rem,1fr)_minmax(0,2fr)] xl:grid-rows-[auto_1fr]'>
                    {!isPersonal && (
                        <div className='flex min-w-0 flex-col gap-5'>
                            <RecurringBills
                                key={month}
                                data={data}
                                month={month}
                                onSave={saveBill}
                                onChange={changeBill}
                                onPayment={recordBillPayment}
                            />
                        </div>
                    )}
                    <div
                        className={
                            isPersonal
                                ? 'min-w-0 xl:col-span-full'
                                : 'min-w-0 xl:col-start-2 xl:row-span-2 xl:row-start-1'
                        }
                    >
                        <Expenses
                            data={data}
                            month={month}
                            expanded
                            oneOffOnly={!isPersonal}
                            category={category}
                            onCategoryChange={setCategory}
                            onViewAll={viewExpenses}
                            onSplitExpense={splitExpense}
                        />
                    </div>
                    {!isPersonal && (
                        <HouseholdContributions
                            data={data}
                            month={month}
                            onChange={saveContribution}
                        />
                    )}
                </div>
            )}
            {view === 'insights' && (
                <Insights data={data} month={month} onCategorySelect={selectCategory} />
            )}
            {isPersonal && view === 'budget' && (
                <Budget data={data} family={spaces.family} month={month} />
            )}
            {!isPersonal && view === 'balances' && (
                <Balances data={data} expanded onViewAll={viewBalances} />
            )}
            {!isPersonal && view === 'goals' && <Goals data={data} onContribute={contribute} />}
            {isPersonal && view === 'debts' && (
                <Debts data={data} onSave={saveDebt} onPlanChange={saveDebtPlan} />
            )}
            {isPersonal && view === 'income' && (
                <IncomeAndTaxes
                    data={data}
                    family={spaces.family}
                    month={month}
                    onSave={saveIncome}
                    onNotice={saveTaxNotice}
                    onPayment={saveTaxPayment}
                    onContribution={saveContribution}
                />
            )}
        </section>
    );
}
