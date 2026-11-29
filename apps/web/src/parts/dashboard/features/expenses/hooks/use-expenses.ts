import { useState } from 'react';

import { getMonthExpenses } from '../../../helpers/monthly-spending';
import type { Expense, Category, DashboardData } from '../../../helpers/finance';

export function useExpenses(
    data: DashboardData,
    month: string,
    expanded: boolean,
    category: Category | 'all',
) {
    const expenses = getMonthExpenses(data.expenses, month);
    const [query, setQuery] = useState('');
    const [selected, setSelected] = useState<Expense | null>(null);
    const filtered = expenses.filter(
        (expense) =>
            (category === 'all' || expense.category === category) &&
            expense.description.toLowerCase().includes(query.trim().toLowerCase()),
    );
    const visible = expanded ? filtered : filtered.slice(0, 4);

    return { query, visible, setQuery, selected, filtered, setSelected };
}
