'use client';

import { useState } from 'react';
import type { Expense } from '@dashboard/finance';
import { usePreviewSpace } from '@dashboard/preview';
import { ViewHeader } from '@dashboard/shell/view-header';
import { useDashboardNavigation } from '@dashboard/navigation';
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

export function ExpensesPage({ hub, month, category }: DashboardPageProps) {
    const { data } = usePreviewSpace(hub);
    const { href, push } = useDashboardNavigation();
    const actions = useExpenseActions(hub);
    const { saveContribution } = useContributionActions(hub, month);
    const family = hub === 'family';
    const [listRevision, setListRevision] = useState(0);
    const saveExpense = (expense: Expense) => {
        actions.saveExpense(expense);
        setListRevision((revision) => revision + 1);
    };

    return (
        <>
            <ViewHeader
                data={data}
                month={month}
                description={
                    family
                        ? 'Recurring bills and one-off family expenses.'
                        : 'Private expenses, separate from the family.'
                }
                actions={
                    month <= data.asOf.slice(0, 7) && (
                        <AddExpense data={data} month={month} onSave={saveExpense} />
                    )
                }
            />
            <div className='flex min-w-0 flex-col gap-5'>
                {family && (
                    <RecurringBills
                        key={`bills-${month}`}
                        data={data}
                        month={month}
                        onSave={actions.saveBill}
                        onChange={actions.changeBill}
                        onPayment={actions.recordBillPayment}
                    />
                )}
                <Expenses
                    key={`expenses-${month}-${listRevision}`}
                    data={data}
                    month={month}
                    expanded
                    oneOffOnly={family}
                    category={category}
                    onCategoryChange={(value) => {
                        if (value !== category) push(href('expenses', { category: value }));
                    }}
                    onSplitExpense={family ? actions.splitExpense : undefined}
                />
                {family && (
                    <HouseholdContributions
                        summary={getContributionSummary(data, month)}
                        onChange={saveContribution}
                    />
                )}
            </div>
        </>
    );
}
