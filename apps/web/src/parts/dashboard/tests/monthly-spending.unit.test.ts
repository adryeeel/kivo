import { it, expect } from 'vitest';
import { getBalances } from '@dashboard/balances/activity';
import { mockDashboard } from '@dashboard/preview/mock-data';
import { getHouseholdShares } from '@dashboard/preview/household-shares';
import { mockPersonalDashboard } from '@dashboard/preview/personal-data';
import {
    getMonthExpenses,
    getPreviousMonth,
    getMonthlySpending,
} from '@dashboard/helpers/monthly-spending';

it('compares January with December of the previous year', () => {
    expect(getPreviousMonth('2026-01')).toBe('2025-12');
});

it('filters and sorts monthly expenses without changing the ledger', () => {
    const expenses = [
        { ...mockDashboard.expenses[0], id: 'a', date: '2026-11-02' },
        { ...mockDashboard.expenses[0], id: 'b', date: '2026-11-02' },
        { ...mockDashboard.expenses[0], id: 'c', date: '2026-10-31' },
        { ...mockDashboard.expenses[0], id: 'd', date: '2026-11-03' },
    ];

    expect(getMonthExpenses(expenses, '2026-11').map((expense) => expense.id)).toEqual([
        'd',
        'b',
        'a',
    ]);
    expect(expenses.map((expense) => expense.id)).toEqual(['a', 'b', 'c', 'd']);
});

it('adds only the current member’s family shares to the personal budget', () => {
    const data = structuredClone(mockPersonalDashboard);
    const family = structuredClone(mockDashboard);
    data.expenses = [
        {
            ...data.expenses[0],
            amountMinor: 2500,
            date: '2026-11-01',
            category: 'Dining',
        },
    ];
    family.expenses = [
        {
            ...family.expenses[0],
            category: 'Home',
            amountMinor: 9000,
            date: '2026-11-01',
            shares: [
                { amountMinor: 3000, memberId: data.currentMemberId },
                { amountMinor: 6000, memberId: 'another-member' },
            ],
        },
    ];
    data.months = [{ value: '2026-11', budgetMinor: 10000 }];

    const spending = getMonthlySpending(
        data,
        getHouseholdShares(family.expenses, data.currentMemberId),
        '2026-11',
    );

    expect(spending.total).toBe(2500);
    expect(spending.yourShare).toBe(3000);
    expect(spending.budgetSpent).toBe(5500);
    expect(spending.remaining).toBe(4500);
    expect(spending.breakdown).toEqual([{ amount: 2500, name: 'Dining' }]);
    expect(spending.budgetBreakdown).toEqual([
        { name: 'Home', amount: 3000 },
        { amount: 2500, name: 'Dining' },
    ]);
});

it('plans bills in a month with no spending without changing all-time family balances', () => {
    const spending = getMonthlySpending(mockDashboard, {}, '2026-12');

    expect(spending.total).toBe(0);
    expect(spending.budgetSpent).toBe(0);
    expect(spending.budget).toBe(101800);
    expect(spending.remaining).toBe(101800);
    expect(spending.breakdown).toEqual([]);
    expect(getBalances(mockDashboard)[mockDashboard.currentMemberId]).toBe(6000);
});
