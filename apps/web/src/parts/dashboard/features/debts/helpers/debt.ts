import { shiftMonth } from '@/parts/dashboard/helpers/finance';

export const maxTrackedDebts = 50;
export const maxProjectionMonths = 600;

export interface Debt {
    id: string;
    name: string;
    kind: 'credit-card' | 'loan' | 'instalment';
    balanceMinor: number;
    annualRateBps: number;
    minimumPaymentMinor: number;
}

export interface DebtPlan {
    monthlyBudgetMinor: number;
    strategy: 'avalanche' | 'snowball';
    paidMonths?: string[];
    paidPayments?: Record<string, string[]>;
}

export type DebtPlanUpdate = (plan: DebtPlan) => DebtPlan;

interface DebtPayment {
    debtId: string;
    paymentMinor: number;
    interestMinor: number;
    balanceMinor: number;
}

export interface DebtMonth {
    month: number;
    balanceMinor: number;
    paymentMinor: number;
    interestMinor: number;
    payments: DebtPayment[];
}

export interface DebtProjection {
    status: 'paid-off' | 'below-minimum' | 'not-decreasing' | 'over-horizon';
    months: DebtMonth[];
    totalInterestMinor: number;
    totalPaidMinor: number;
}

export function parseInterestRate(value: unknown) {
    if (typeof value !== 'string' || !/^\d{1,3}(\.\d{1,2})?$/.test(value)) return null;
    const [whole, fraction = ''] = value.split('.');
    const rate = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));

    return rate <= 10000 ? rate : null;
}

export function monthlyInterest(balanceMinor: number, annualRateBps: number) {
    return Math.round((balanceMinor * annualRateBps) / 120000);
}

export function projectDebt(
    debts: Debt[],
    plan: DebtPlan,
    horizon = maxProjectionMonths,
): DebtProjection {
    if (
        debts.length > maxTrackedDebts ||
        new Set(debts.map((debt) => debt.id)).size !== debts.length ||
        debts.some(
            (debt) =>
                !Number.isSafeInteger(debt.balanceMinor) ||
                debt.balanceMinor < 0 ||
                debt.balanceMinor > 1000000000 ||
                !Number.isSafeInteger(debt.annualRateBps) ||
                debt.annualRateBps < 0 ||
                debt.annualRateBps > 10000 ||
                !Number.isSafeInteger(debt.minimumPaymentMinor) ||
                debt.minimumPaymentMinor <= 0 ||
                debt.minimumPaymentMinor > 1000000000,
        ) ||
        !Number.isSafeInteger(plan.monthlyBudgetMinor) ||
        plan.monthlyBudgetMinor < 0 ||
        !['avalanche', 'snowball'].includes(plan.strategy) ||
        !Number.isInteger(horizon) ||
        horizon < 1 ||
        horizon > maxProjectionMonths
    )
        throw new Error(
            'Valid balances, rates, minimum payments, and a nonnegative monthly budget are required.',
        );

    const balances = debts.map((debt) => debt.balanceMinor);
    const result: DebtProjection = {
        months: [],
        totalPaidMinor: 0,
        status: 'paid-off',
        totalInterestMinor: 0,
    };

    for (let month = 1; month <= horizon; month++) {
        const opening = balances.reduce((sum, amount) => sum + amount, 0);
        if (opening === 0) return result;
        const interest = balances.map((balance, index) =>
            monthlyInterest(balance, debts[index].annualRateBps),
        );
        const minimums = balances.map((balance, index) =>
            balance > 0 ? Math.min(debts[index].minimumPaymentMinor, balance + interest[index]) : 0,
        );
        const minimumTotal = minimums.reduce((sum, amount) => sum + amount, 0);
        const interestTotal = interest.reduce((sum, amount) => sum + amount, 0);

        if (plan.monthlyBudgetMinor < minimumTotal) return { ...result, status: 'below-minimum' };
        if (plan.monthlyBudgetMinor <= interestTotal)
            return { ...result, status: 'not-decreasing' };

        const payments = [...minimums];
        for (let index = 0; index < balances.length; index++)
            balances[index] += interest[index] - payments[index];
        let extra = plan.monthlyBudgetMinor - minimumTotal;
        const priority = debts
            .map((debt, index) => ({ ...debt, index }))
            .filter(({ index }) => balances[index] > 0)
            .toSorted(
                (a, b) =>
                    (plan.strategy === 'avalanche'
                        ? b.annualRateBps - a.annualRateBps
                        : balances[a.index] - balances[b.index]) || a.id.localeCompare(b.id),
            );

        for (const { index } of priority) {
            const payment = Math.min(extra, balances[index]);
            payments[index] += payment;
            balances[index] -= payment;
            extra -= payment;
        }

        const paymentTotal = payments.reduce((sum, amount) => sum + amount, 0);
        result.totalInterestMinor += interestTotal;
        result.totalPaidMinor += paymentTotal;
        result.months.push({
            month,
            paymentMinor: paymentTotal,
            interestMinor: interestTotal,
            balanceMinor: balances.reduce((sum, amount) => sum + amount, 0),
            payments: debts.map((debt, index) => ({
                debtId: debt.id,
                paymentMinor: payments[index],
                balanceMinor: balances[index],
                interestMinor: interest[index],
            })),
        });
    }

    return {
        ...result,
        status: balances.some((balance) => balance > 0) ? 'over-horizon' : 'paid-off',
    };
}

export function paymentForTerm(debts: Debt[], months: number, strategy: DebtPlan['strategy']) {
    if (!Number.isInteger(months) || months < 1 || months > maxProjectionMonths)
        throw new Error(`Choose a term between 1 and ${maxProjectionMonths} months.`);
    let lower = 1;
    let upper = Math.max(
        1,
        debts.reduce(
            (sum, debt) =>
                sum + debt.balanceMinor + monthlyInterest(debt.balanceMinor, debt.annualRateBps),
            0,
        ),
    );

    projectDebt(debts, { strategy, monthlyBudgetMinor: upper }, months);
    if (debts.every((debt) => debt.balanceMinor === 0)) return 0;
    while (lower < upper) {
        const candidate = Math.floor((lower + upper) / 2);
        if (
            projectDebt(debts, { strategy, monthlyBudgetMinor: candidate }, months).status ===
            'paid-off'
        )
            upper = candidate;
        else lower = candidate + 1;
    }

    return lower;
}

export function debtMonth(asOf: string, number: number) {
    return shiftMonth(asOf.slice(0, 7), number);
}

export function scheduledDebtPayments(month: DebtMonth) {
    return month.payments.filter(({ paymentMinor }) => paymentMinor > 0);
}

export function paidDebtIds(plan: DebtPlan, month: string, payments: DebtPayment[]) {
    return (
        plan.paidPayments?.[month] ??
        (plan.paidMonths?.includes(month) ? payments.map(({ debtId }) => debtId) : [])
    );
}

export function recordDebtPayment(
    plan: DebtPlan,
    month: string,
    payments: DebtPayment[],
    debtId: string,
    checked: boolean,
): DebtPlan {
    const paid = new Set(paidDebtIds(plan, month, payments));
    if (checked) paid.add(debtId);
    else paid.delete(debtId);

    return { ...plan, paidPayments: { ...plan.paidPayments, [month]: [...paid] } };
}

export function paymentStatus(
    month: string,
    currentMonth: string,
    settled: boolean,
): 'paid' | 'overdue' | 'due' | 'upcoming' {
    if (settled) return 'paid';
    if (month < currentMonth) return 'overdue';
    return month === currentMonth ? 'due' : 'upcoming';
}

export function nextUnpaidDebtMonth(months: DebtMonth[], asOf: string, plan: DebtPlan) {
    for (const month of months) {
        const scheduled = scheduledDebtPayments(month);
        const paid = paidDebtIds(plan, debtMonth(asOf, month.month), scheduled);
        const payments = scheduled.filter(({ debtId }) => !paid.includes(debtId));
        if (payments.length > 0) {
            return {
                payments,
                month: month.month,
                paymentMinor: payments.reduce((sum, item) => sum + item.paymentMinor, 0),
            };
        }
    }

    return undefined;
}
