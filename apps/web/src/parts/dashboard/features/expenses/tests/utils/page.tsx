import { useState } from 'react';
import { render } from 'vitest-browser-react';

import { ThemeProvider } from '@kivo/ui/providers/theme';

import { mockDashboard } from '@/parts/dashboard/const/mock-data';
import type { Expense, Category, DashboardData } from '@/parts/dashboard/helpers/finance';

import { Expenses } from '../../expenses';
import { AddExpense } from '../../components/add-expense';
import { PersonalExpenses } from '../../personal-expenses';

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
                onViewAll={() => {}}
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
            family={family}
            month='2026-11'
            category='all'
            onCategoryChange={() => {}}
        />,
        { wrapper: ThemeProvider },
    );
}
