import { useState } from 'react';
import { render } from 'vitest-browser-react';

import { ThemeProvider } from '@kivo/ui/providers/theme';

import { Expenses } from '../../expenses';
import { dashboardHref } from '../../../routes';
import { AddExpense } from '../../components/add-expense';
import { mockDashboard } from '../../../preview/mock-data';
import type { Expense, Category, DashboardData } from '../../../helpers/finance';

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
