import { it, expect } from 'vitest';
import { equalShares } from '@dashboard/expenses/rules';
import { getBalances } from '@dashboard/balances/activity';
import { mockDashboard } from '@dashboard/preview/mock-data';
import { parseAmount, formatMoney } from '@dashboard/utils/money';
import { cumulativeSpending } from '@dashboard/insights/helpers/cumulative-spending';

const invalidAmounts = [
    '',
    '0',
    '-1',
    '1,25',
    '1.001',
    '1e3',
    'Infinity',
    '10000000.01',
    ' 1 ',
    null,
];

it.for(invalidAmounts)('rejects invalid or ambiguous money input %s', (value) => {
    expect(parseAmount(value)).toBeNull();
});

it('parses decimal text into bounded integer cents', () => {
    expect(parseAmount('0.01')).toBe(1);
    expect(parseAmount('24.50')).toBe(2450);
    expect(parseAmount('10000000')).toBe(1_000_000_000);
    expect(formatMoney(2450, mockDashboard.workspace)).toBe('€24.50');
});

it('allocates remainder cents in participant order without losing money', () => {
    expect(equalShares(1000, ['alex', 'ana', 'leo'])).toEqual([
        { memberId: 'alex', amountMinor: 334 },
        { memberId: 'ana', amountMinor: 333 },
        { memberId: 'leo', amountMinor: 333 },
    ]);
    expect(equalShares(1, ['alex', 'ana', 'leo']).map((share) => share.amountMinor)).toEqual([
        1, 0, 0,
    ]);
    expect(() => equalShares(100, [])).toThrow(
        'A positive amount and unique participants are required.',
    );
    expect(() => equalShares(100, ['alex', 'alex'])).toThrow(
        'A positive amount and unique participants are required.',
    );
});

it('keeps the fixture ledger balanced and its shares consistent', () => {
    for (const expense of mockDashboard.expenses) {
        expect(expense.shares.reduce((sum, share) => sum + share.amountMinor, 0)).toBe(
            expense.amountMinor,
        );
    }

    expect(getBalances(mockDashboard)).toEqual({ leo: 0, alex: 6000, ana: -6000 });
    expect(
        mockDashboard.expenses
            .filter((expense) => expense.date.startsWith('2026-11'))
            .reduce((sum, expense) => sum + expense.amountMinor, 0),
    ).toBe(128000);
});

it('ignores pending payments and goal earmarks when calculating debt', () => {
    const data = structuredClone(mockDashboard);
    data.settlements.push({
        senderId: 'ana',
        amountMinor: 6000,
        status: 'pending',
        recipientId: 'alex',
    });
    data.goals[0].savedMinor += 10000;

    expect(getBalances(data)).toEqual({ leo: 0, alex: 6000, ana: -6000 });

    data.settlements.at(-1)!.status = 'confirmed';

    expect(getBalances(data)).toEqual({ ana: 0, leo: 0, alex: 0 });
});

it('includes the final day of a longer comparison month', () => {
    const expense = { ...mockDashboard.expenses[0], amountMinor: 1000, date: '2026-10-31' };
    const series = cumulativeSpending([expense], '2026-10');

    expect(series).toHaveLength(32);
    expect(series[30]).toBe(0);
    expect(series[31]).toBe(1000);
    expect(cumulativeSpending([expense], '2026-11').at(-1)).toBe(0);
});
