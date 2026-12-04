import { it, expect } from 'vitest';
import { getBalances } from '@dashboard/balances/activity';
import { mockDashboard } from '@dashboard/preview/mock-data';
import { mockIncome, mockTaxNotices } from '@dashboard/income/const/mock-data';
import {
    taxStatus,
    outstandingTax,
    recordTaxPayment,
    validBusinessDate,
    incomeAfterWithholding,
    parseNonnegativeAmount,
} from '@dashboard/income/helpers/income';

it('uses recorded salary and self-employed withholding without applying a universal tax rate', () => {
    expect(incomeAfterWithholding(mockIncome[0])).toBe(209900);
    expect(incomeAfterWithholding(mockIncome[1])).toBe(73150);
    expect(incomeAfterWithholding({ ...mockIncome[1], irsWithheldMinor: 0 })).toBe(95000);
    expect(() => incomeAfterWithholding({ ...mockIncome[0], grossMinor: 100 })).toThrow(
        'Check the gross income and recorded withholding amounts.',
    );
    expect(() => incomeAfterWithholding({ ...mockIncome[1], ssWithheldMinor: 1 })).toThrow(
        'Check the gross income and recorded withholding amounts.',
    );
    expect(() =>
        incomeAfterWithholding({ ...mockIncome[0], grossMinor: Number.MAX_SAFE_INTEGER }),
    ).toThrow('Check the gross income and recorded withholding amounts.');
});

it('tracks partial and full notice payments independently of income deductions', () => {
    const original = structuredClone(mockTaxNotices[0]);
    expect(outstandingTax(original)).toBe(21458);
    expect(taxStatus(original, '2026-11-26')).toBe('Overdue');
    const paid = recordTaxPayment(
        original,
        { id: 'final', date: '2026-11-26', amountMinor: 21458 },
        '2026-11-26',
    );
    expect(outstandingTax(paid)).toBe(0);
    expect(taxStatus(paid, '2026-11-26')).toBe('Paid');
    expect(outstandingTax(original)).toBe(21458);
    expect(taxStatus({ ...original, dueDate: '2026-12-20' }, '2026-11-26')).toBe('Part paid');
    expect(taxStatus(mockTaxNotices[1], '2026-11-26')).toBe('Due');
    expect(mockIncome[0].ssWithheldMinor).toBe(28600);
});

it('rejects overpayments, duplicate payment IDs, invalid dates, and ambiguous amounts', () => {
    const notice = mockTaxNotices[0];
    for (const payment of [
        { id: 'over', date: '2026-11-26', amountMinor: 21459 },
        { id: 'zero', amountMinor: 0, date: '2026-11-26' },
        { id: 'ss-part', amountMinor: 1, date: '2026-11-26' },
    ])
        expect(() => recordTaxPayment(notice, payment, '2026-11-26')).toThrow(
            'Payments must be unique, positive, and within the notice balance.',
        );
    expect(() =>
        recordTaxPayment(
            notice,
            { id: 'future', amountMinor: 1, date: '2026-11-27' },
            '2026-11-26',
        ),
    ).toThrow('Choose a valid payment date on or before the sample date.');
    expect(validBusinessDate('2026-02-30')).toBe(false);
    expect(validBusinessDate('2026-11-26')).toBe(true);
    expect(parseNonnegativeAmount('0.00')).toBe(0);
    for (const value of ['-1', '1e3', '1,50', '1.001'])
        expect(parseNonnegativeAmount(value)).toBeNull();
});

it('does not turn agreed household contributions into expenses or member debts', () => {
    const family = structuredClone(mockDashboard);
    const before = getBalances(family);
    family.contributions[0].amountMinor = 100000;
    expect(getBalances(family)).toEqual(before);
    expect(family.income).toEqual([]);
    expect(family.taxNotices).toEqual([]);
});
