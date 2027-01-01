import { useState } from 'react';
import { getMonthExpenses } from '@dashboard/helpers/monthly-spending';
import type { Expense, Category, DashboardData } from '@dashboard/model';

export function useExpenses(
    data: DashboardData,
    month: string,
    expanded: boolean,
    category: Category | 'all',
    oneOffOnly: boolean,
) {
    const expenses = getMonthExpenses(data.expenses, month);
    const [order, setOrder] = useState('recent');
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
    const visible = !expanded
        ? filtered.slice(0, 4)
        : order === 'oldest'
          ? filtered.toReversed()
          : order === 'largest'
            ? filtered.toSorted((a, b) => b.amountMinor - a.amountMinor)
            : order === 'smallest'
              ? filtered.toSorted((a, b) => a.amountMinor - b.amountMinor)
              : filtered;

    return { order, query, visible, setOrder, setQuery, selected, filtered, expenses, setSelected };
}
