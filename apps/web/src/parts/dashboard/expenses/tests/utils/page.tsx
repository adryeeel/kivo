import { useState } from 'react';
import { render } from 'vitest-browser-react';
import { Expenses } from '@dashboard/expenses/expenses';
import { mockDashboard } from '@dashboard/preview/mock-data';
import { AddExpense } from '@dashboard/expenses/components/add-expense';
import { getHouseholdShares } from '@dashboard/preview/household-shares';
import { PersonalExpenses } from '@dashboard/expenses/personal-expenses';
import type { Expense, Category, DashboardData } from '@dashboard/finance';

import { ThemeProvider } from '@kivo/ui/providers/theme';

interface Props {
    data?: DashboardData;
    expanded?: boolean;
    onSave?: (expense: Expense) => void;
}
function ExpenseSubject({ expanded = true, onSave = () => {}, data = mockDashboard }: Props) {
    const [category, setCategory] = useState<Category | 'all'>('all');

    return (
        <>
            <AddExpense data={data} month='2026-11' onSave={onSave} />
            <Expenses
                data={data}
                month='2026-11'
                expanded={expanded}
                category={category}
                onCategoryChange={setCategory}
            />
        </>
    );
}

export function renderExpenses(props: Props = {}) {
    return render(<ExpenseSubject {...props} />, { wrapper: ThemeProvider });
}

export function renderPersonalExpenses(data: DashboardData, family = mockDashboard) {
    return render(
        <PersonalExpenses
            data={data}
            shares={getHouseholdShares(family.expenses, data.currentMemberId)}
            month='2026-11'
            category='all'
            onCategoryChange={() => {}}
        />,
        { wrapper: ThemeProvider },
    );
}
