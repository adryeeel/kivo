'use client';

import { useState } from 'react';
import type { Expense } from '@dashboard/finance';
import { usePreviewSpace } from '@dashboard/preview';
import { ViewHeader } from '@dashboard/shell/view-header';
import { useDashboardNavigation } from '@dashboard/navigation';
import { usePreviewHouseholdShares } from '@dashboard/preview';
import type { DashboardPageProps } from '@dashboard/route-page';
import {
    HouseholdContributions,
    getContributionSummary,
    useContributionActions,
} from '@dashboard/contributions';

import { Expenses } from './expenses';
import { useExpenseActions } from './actions';
import { RecurringBills } from './recurring-bills';
import { AddExpense } from './components/add-expense';
import { PersonalExpenses } from './personal-expenses';

export function ExpensesPage({ hub, month, category }: DashboardPageProps) {
    const { data } = usePreviewSpace(hub);
    const { href, push } = useDashboardNavigation();
    const shares = usePreviewHouseholdShares(hub);
    const actions = useExpenseActions(hub);
    const { saveContribution } = useContributionActions(hub, month);
    const family = hub === 'family';
    const [listRevision, setListRevision] = useState(0);
    const saveExpense = (expense: Expense) => {
        actions.saveExpense(expense);
        setListRevision((revision) => revision + 1);
    };

    const changeCategory = (value: DashboardPageProps['category']) => {
        if (value !== category) push(href('expenses', { category: value }));
    };

    return (
        <>
            <ViewHeader
                data={data}
                month={month}
                description={
                    family
                        ? 'Recurring bills and one-off family expenses.'
                        : 'Your monthly plan and private expenses.'
                }
                actions={
                    month <= data.asOf.slice(0, 7) && (
                        <AddExpense data={data} month={month} onSave={saveExpense} />
                    )
                }
            />
            {family ? (
                <div className='grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(19rem,1fr)_minmax(0,2fr)] xl:grid-rows-[auto_1fr]'>
                    <div className='flex min-w-0 flex-col gap-5'>
                        <RecurringBills
                            key={month}
                            data={data}
                            month={month}
                            onSave={actions.saveBill}
                            onChange={actions.changeBill}
                            onPayment={actions.recordBillPayment}
                        />
                    </div>
                    <div className='min-w-0 xl:col-start-2 xl:row-span-2 xl:row-start-1'>
                        <Expenses
                            key={`${month}-${listRevision}`}
                            data={data}
                            month={month}
                            expanded
                            oneOffOnly
                            category={category}
                            onCategoryChange={changeCategory}
                            onSplitExpense={actions.splitExpense}
                        />
                    </div>
                    <HouseholdContributions
                        summary={getContributionSummary(data, month)}
                        onChange={saveContribution}
                    />
                </div>
            ) : (
                <PersonalExpenses
                    data={data}
                    shares={shares}
                    month={month}
                    category={category}
                    listKey={`${month}-${listRevision}`}
                    onCategoryChange={changeCategory}
                />
            )}
        </>
    );
}
