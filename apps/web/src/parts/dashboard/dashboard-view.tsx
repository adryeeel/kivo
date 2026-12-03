import { Debts } from '@/parts/dashboard/features/debts';
import { Overview } from '@/parts/dashboard/features/overview';
import { Expenses } from '@/parts/dashboard/features/expenses';
import { Insights } from '@/parts/dashboard/features/insights';
import { Balances } from '@/parts/dashboard/features/balances';
import { Goals, Savings } from '@/parts/dashboard/features/goals';
import { IncomeAndTaxes } from '@/parts/dashboard/features/income';
import type { useDashboard } from '@/parts/dashboard/hooks/use-dashboard';
import { HouseholdContributions } from '@/parts/dashboard/features/contributions';
import { PersonalExpenses } from '@/parts/dashboard/features/expenses/personal-expenses';
import { RecurringBills } from '@/parts/dashboard/features/household-spending/recurring-bills';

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
            {view === 'expenses' &&
                (isPersonal ? (
                    <PersonalExpenses
                        data={data}
                        family={spaces.family}
                        month={month}
                        category={category}
                        onCategoryChange={setCategory}
                    />
                ) : (
                    <div className='grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(19rem,1fr)_minmax(0,2fr)] xl:grid-rows-[auto_1fr]'>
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
                        <div className='min-w-0 xl:col-start-2 xl:row-span-2 xl:row-start-1'>
                            <Expenses
                                data={data}
                                month={month}
                                expanded
                                oneOffOnly
                                category={category}
                                onCategoryChange={setCategory}
                                onSplitExpense={splitExpense}
                            />
                        </div>
                        <HouseholdContributions
                            data={data}
                            month={month}
                            onChange={saveContribution}
                        />
                    </div>
                ))}
            {view === 'insights' && (
                <Insights data={data} month={month} onCategorySelect={selectCategory} />
            )}
            {isPersonal && view === 'savings' && <Savings data={data} onContribute={contribute} />}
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
