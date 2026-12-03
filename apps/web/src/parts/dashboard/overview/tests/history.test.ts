import { it, expect } from 'vitest';
import { mockDashboard } from '@dashboard/preview/mock-data';
import { getHouseholdShares } from '@dashboard/preview/household-shares';
import { mockPersonalDashboard } from '@dashboard/preview/personal-data';
import { getOverviewHistory } from '@dashboard/overview/helpers/get-overview-history';

it('compares after-withholding income with private expenses and cent-exact family shares', () => {
    expect(
        getOverviewHistory(
            mockPersonalDashboard,
            getHouseholdShares(mockDashboard.expenses, mockPersonalDashboard.currentMemberId),
            '2026-11',
        ),
    ).toEqual([
        { income: 161700, spending: 45200, month: '2026-09' },
        { income: 207400, spending: 58267, month: '2026-10' },
        { income: 283050, spending: 59408, month: '2026-11' },
    ]);
});

it('keeps household history independent from private income and limits it to the selected period', () => {
    expect(getOverviewHistory(mockDashboard, {}, '2026-10')).toEqual([
        {
            oneOff: 36000,
            agreed: 170000,
            month: '2026-09',
            spending: 126000,
            recurring: 90000,
        },
        {
            oneOff: 31500,
            agreed: 180000,
            month: '2026-10',
            spending: 135500,
            recurring: 104000,
        },
    ]);
});

it('groups recurring spending by payment date and distinguishes unset agreements from zero', () => {
    const data = structuredClone(mockDashboard);
    const electricity = data.expenses.find(({ id }) => id === 'oct-3')!;
    electricity.date = '2026-11-02';
    data.contributions = [{ amountMinor: 0, memberId: 'ana', month: '2026-11' }];

    const [, october, november] = getOverviewHistory(data, {}, '2026-11');
    expect(october).toMatchObject({ agreed: null, month: '2026-10', recurring: 93000 });
    expect(november).toMatchObject({
        agreed: 0,
        oneOff: 26800,
        month: '2026-11',
        spending: 139000,
        recurring: 112200,
    });
});

it('omits empty family months while retaining recorded zero agreements', () => {
    const data = structuredClone(mockDashboard);
    data.expenses = data.expenses.filter((expense) => expense.date.startsWith('2026-11'));
    data.contributions = [{ amountMinor: 0, memberId: 'ana', month: '2026-09' }];

    expect(getOverviewHistory(data, {}, '2026-11').map((point) => point.month)).toEqual([
        '2026-09',
        '2026-11',
    ]);
    data.expenses = [];
    data.contributions = [];
    expect(getOverviewHistory(data, {}, '2026-11')).toEqual([]);
});
