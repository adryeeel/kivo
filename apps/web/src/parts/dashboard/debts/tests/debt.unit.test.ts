import { it, expect } from 'vitest';
import type { Debt, DebtPlan } from '@dashboard/debts/model';
import { debtMonth, recordDebtPayment } from '@dashboard/debts/payments';
import { projectDebt, paymentForTerm, parseInterestRate } from '@dashboard/debts/projection';

const loan: Debt = {
    id: 'loan',
    name: 'Loan',
    kind: 'loan',
    balanceMinor: 10000,
    annualRateBps: 1200,
    minimumPaymentMinor: 1000,
};

it('rounds monthly interest to cents and caps the final payment at the actual amount owed', () => {
    const result = projectDebt([loan], { strategy: 'avalanche', monthlyBudgetMinor: 6000 });
    expect(result.status).toBe('paid-off');
    expect(
        result.months.map(({ paymentMinor, balanceMinor, interestMinor }) => [
            interestMinor,
            paymentMinor,
            balanceMinor,
        ]),
    ).toEqual([
        [100, 6000, 4100],
        [41, 4141, 0],
    ]);
    expect(result.totalInterestMinor).toBe(141);
    expect(result.totalPaidMinor).toBe(10141);
    expect(result.totalPaidMinor - result.totalInterestMinor).toBe(loan.balanceMinor);
});

it('supports zero-interest debts and rolls freed-up payments into the next debt in the same month', () => {
    const zero = { ...loan, id: 'zero', annualRateBps: 0, balanceMinor: 9000 };
    const avalanche = projectDebt([loan, zero], {
        strategy: 'avalanche',
        monthlyBudgetMinor: 15000,
    });
    const snowball = projectDebt([loan, zero], { strategy: 'snowball', monthlyBudgetMinor: 15000 });
    expect(
        avalanche.months[0].payments.map(({ debtId, paymentMinor }) => [debtId, paymentMinor]),
    ).toEqual([
        ['loan', 10100],
        ['zero', 4900],
    ]);
    expect(avalanche.totalInterestMinor).toBe(100);
    expect(snowball.totalInterestMinor).toBe(141);
    expect(
        projectDebt([zero], { strategy: 'avalanche', monthlyBudgetMinor: 5000 }).months.map(
            (item) => item.paymentMinor,
        ),
    ).toEqual([5000, 4000]);
});

it('refuses to promise payoff when the budget misses minimums or does not reduce principal', () => {
    expect(projectDebt([loan], { strategy: 'avalanche', monthlyBudgetMinor: 999 }).status).toBe(
        'below-minimum',
    );
    expect(
        projectDebt([{ ...loan, minimumPaymentMinor: 50 }], {
            strategy: 'avalanche',
            monthlyBudgetMinor: 100,
        }).status,
    ).toBe('not-decreasing');
    expect(projectDebt([loan], { strategy: 'avalanche', monthlyBudgetMinor: 1000 }, 1).status).toBe(
        'over-horizon',
    );
});

it('finds the smallest cent-exact monthly payment that reaches a target term', () => {
    const payment = paymentForTerm([loan], 2, 'avalanche');
    expect(payment).toBe(5075);
    expect(
        projectDebt([loan], { strategy: 'avalanche', monthlyBudgetMinor: payment }, 2).status,
    ).toBe('paid-off');
    expect(
        projectDebt([loan], { strategy: 'avalanche', monthlyBudgetMinor: payment - 1 }, 2).status,
    ).not.toBe('paid-off');
    expect(paymentForTerm([{ ...loan, annualRateBps: 0 }], 100, 'avalanche')).toBe(1000);
    expect(debtMonth('2026-11-26', 2)).toBe('2027-01');
});

it('rejects unsafe financial inputs and ambiguous interest rates', () => {
    expect(parseInterestRate('19.95')).toBe(1995);
    expect(parseInterestRate('0')).toBe(0);
    for (const rate of ['1e2', '19,9', '-1', '100.01', '1.001', ''])
        expect(parseInterestRate(rate)).toBeNull();
    for (const invalid of [
        { balanceMinor: -1 },
        { annualRateBps: 10001 },
        { minimumPaymentMinor: 0 },
        { balanceMinor: 1.5 },
    ]) {
        expect(() =>
            projectDebt([{ ...loan, ...invalid }], {
                strategy: 'avalanche',
                monthlyBudgetMinor: 1000,
            }),
        ).toThrow(
            'Valid balances, rates, minimum payments, and a nonnegative monthly budget are required.',
        );
    }
    expect(() =>
        projectDebt([loan, loan], { strategy: 'avalanche', monthlyBudgetMinor: 1000 }),
    ).toThrow(
        'Valid balances, rates, minimum payments, and a nonnegative monthly budget are required.',
    );
    expect(() => paymentForTerm([loan], 0, 'avalanche')).toThrow(
        'Choose a term between 1 and 600 months.',
    );
});

it('handles empty and fully paid trackers without interest or required payments', () => {
    expect(projectDebt([], { monthlyBudgetMinor: 0, strategy: 'avalanche' })).toEqual({
        months: [],
        totalPaidMinor: 0,
        status: 'paid-off',
        totalInterestMinor: 0,
    });
    expect(paymentForTerm([{ ...loan, balanceMinor: 0 }], 12, 'avalanche')).toBe(0);
});

it('changes one payment without losing other payments or legacy paid months', () => {
    const month = '2026-12';
    const original: DebtPlan = {
        strategy: 'avalanche',
        monthlyBudgetMinor: 6000,
        paidMonths: [month, '2027-01'],
    };
    const otherDebt = { ...loan, id: 'card' };
    const scheduled = projectDebt([loan, otherDebt], original).months[0].payments;
    const updated = recordDebtPayment(original, month, scheduled, 'loan', false);

    expect(updated.paidPayments?.[month]).toEqual(['card']);
    expect(updated.paidMonths).toEqual([month, '2027-01']);
    expect(original.paidPayments).toBeUndefined();

    const cleared = recordDebtPayment(updated, month, scheduled, 'card', false);
    expect(cleared.paidPayments?.[month]).toEqual([]);
    const marked = recordDebtPayment(cleared, month, scheduled, 'loan', true);
    expect(marked.paidPayments?.[month]).toEqual(['loan']);
    expect(recordDebtPayment(marked, month, scheduled, 'loan', true)).toEqual(marked);
});
