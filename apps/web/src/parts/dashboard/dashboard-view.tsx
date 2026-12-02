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
        debt,
        view,
        taxes,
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
        setCategory,
        saveDebtPlan,
        splitExpense,
        paymentReview,
        reviewPayment,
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
                    debt={debt}
                    taxes={taxes}
                    family={spaces.family}
                    month={month}
                    category={category}
                    onCategoryChange={setCategory}
                    onCategorySelect={selectCategory}
                    onNavigate={navigate}
                    onReviewPayment={reviewPayment}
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
                <Debts
                    key={paymentReview?.view === 'debts' ? paymentReview.revision : 0}
                    data={data}
                    reviewMonth={paymentReview?.view === 'debts' ? paymentReview.month : undefined}
                    onSave={saveDebt}
                    onPlanChange={saveDebtPlan}
                />
            )}
            {isPersonal && view === 'income' && (
                <IncomeAndTaxes
                    key={paymentReview?.view === 'income' ? paymentReview.revision : 0}
                    data={data}
                    family={spaces.family}
                    month={month}
                    onSave={saveIncome}
                    reviewNoticeId={
                        paymentReview?.view === 'income' ? paymentReview.noticeId : undefined
                    }
                    onNotice={saveTaxNotice}
                    onPayment={saveTaxPayment}
                    onContribution={saveContribution}
                />
            )}
        </>
    );
}
