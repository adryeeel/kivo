import { it, expect } from 'vitest';

import { mockDashboard } from '../../../const/mock-data';
import { mockPersonalDashboard } from '../../../const/personal-data';
import { getOverviewHistory, getRollingSpending } from '../helpers/get-overview-history';

it('compares after-withholding income with private expenses and cent-exact family shares', () => {
    expect(getOverviewHistory(mockPersonalDashboard, mockDashboard, '2026-11')).toEqual([
        { income: 161700, budget: 110000, spending: 45200, month: '2026-09' },
        { income: 207400, budget: 120000, spending: 58267, month: '2026-10' },
        { income: 283050, budget: 120000, spending: 59408, month: '2026-11' },
    ]);
});

it('keeps household history independent from private income and limits it to the selected period', () => {
    expect(getOverviewHistory(mockDashboard, mockDashboard, '2026-10')).toEqual([
        {
            income: 0,
            budget: 90000,
            oneOff: 36000,
            month: '2026-09',
            spending: 126000,
            billsPaid: 90000,
        },
        {
            income: 0,
            oneOff: 31500,
            budget: 101800,
            month: '2026-10',
            spending: 135500,
            billsPaid: 104000,
        },
    ]);
});

it('compares adjacent 30-day windows, rather than different-length calendar months', () => {
    expect(getRollingSpending(mockDashboard.expenses, '2026-11-26')).toEqual({
        current: 132500,
        previous: 131000,
        endDate: '2026-11-26',
        startDate: '2026-10-28',
    });
});

it('includes exact window boundaries across leap day and excludes future entries', () => {
    const dates = [
        '2024-02-01',
        '2024-03-01',
        '2024-01-31',
        '2024-01-02',
        '2024-01-01',
        '2024-03-02',
    ];
    const expenses = dates.map((date, index) => ({
        ...mockDashboard.expenses[0],
        date,
        amountMinor: (index + 1) * 100,
    }));

    expect(getRollingSpending(expenses, '2024-03-01')).toEqual({
        current: 300,
        previous: 700,
        endDate: '2024-03-01',
        startDate: '2024-02-01',
    });
});
