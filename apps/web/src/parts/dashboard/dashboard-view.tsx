import { Debts } from './features/debts';
import { Goals } from './features/goals';
import { Budget } from './features/budget';
import { Overview } from './features/overview';
import { Expenses } from './features/expenses';
import { Insights } from './features/insights';
import { Balances } from './features/balances';
import { IncomeAndTaxes } from './features/income';
import type { useDashboard } from './hooks/use-dashboard';
import { HouseholdContributions } from './features/contributions';
import { RecurringBills } from './features/household-spending/recurring-bills';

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

    const viewExpenses = () => navigate('expenses');
    const viewBalances = () => navigate('balances');

    return (
        <>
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
                <div className='flex min-w-0 flex-col gap-5'>
                    {!isPersonal && (
                        <RecurringBills
                            key={month}
                            data={data}
                            month={month}
                            onSave={saveBill}
                            onChange={changeBill}
                            onPayment={recordBillPayment}
                        />
                    )}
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
                <div className='max-w-xl'>
                    <Balances data={data} expanded onViewAll={viewBalances} />
                </div>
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
        </>
    );
}
