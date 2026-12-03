import { useState } from 'react';
import { render } from 'vitest-browser-react';
import { dashboardHref } from '@dashboard/routes';
import { Expenses } from '@dashboard/expenses/expenses';
import { mockDashboard } from '@dashboard/preview/mock-data';
import { AddExpense } from '@dashboard/expenses/components/add-expense';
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
                viewAllHref={dashboardHref('family', 'expenses')}
            />
        </>
    );
}

export function renderExpenses(props: Props = {}) {
    return render(<ExpenseSubject {...props} />, { wrapper: ThemeProvider });
}
