import { useState } from 'react';

import { getMonthExpenses } from '@/parts/dashboard/helpers/monthly-spending';
import type { Expense, Category, DashboardData } from '@/parts/dashboard/helpers/finance';

export function useExpenses(
    data: DashboardData,
    month: string,
    expanded: boolean,
    category: Category | 'all',
    oneOffOnly: boolean,
) {
    const expenses = getMonthExpenses(data.expenses, month);
    const [query, setQuery] = useState('');
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const selected = expenses.find(({ id }) => id === selectedId) ?? null;
    const setSelected = (expense: Expense | null) => setSelectedId(expense?.id ?? null);
    const filtered = expenses.filter(
        (expense) =>
            (!oneOffOnly || category !== 'all' || !expense.bill) &&
            (category === 'all' || expense.category === category) &&
            expense.description.toLowerCase().includes(query.trim().toLowerCase()),
    );
    const visible = expanded ? filtered : filtered.slice(0, 4);

    return { query, visible, setQuery, selected, filtered, expenses, setSelected };
}
