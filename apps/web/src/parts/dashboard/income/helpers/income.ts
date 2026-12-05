import { parseAmount } from '@dashboard/utils/money';

export interface Income {
    id: string;
    kind: 'salary' | 'self-employed';
    description: string;
    date: string;
    grossMinor: number;
    ssWithheldMinor: number;
    irsWithheldMinor: number;
}

export interface TaxPayment {
    id: string;
    date: string;
    amountMinor: number;
}

export interface TaxNotice {
    id: string;
    kind: 'ss' | 'irs';
    description: string;
    dueDate: string;
    amountMinor: number;
    incomeId: string | null;
    payments: TaxPayment[];
}

export interface HouseholdContribution {
    month: string;
    memberId: string;
    amountMinor: number;
}

export function parseNonnegativeAmount(value: unknown) {
    if (value === '0' || value === '0.0' || value === '0.00') return 0;

    return parseAmount(value);
}

export function validBusinessDate(value: unknown): value is string {
    return (
        typeof value === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(value) &&
        !Number.isNaN(Date.parse(value)) &&
        new Date(`${value}T12:00:00Z`).toISOString().slice(0, 10) === value
    );
}

export function incomeAfterWithholding(
    income: Pick<Income, 'kind' | 'grossMinor' | 'ssWithheldMinor' | 'irsWithheldMinor'>,
) {
    const amounts = [income.grossMinor, income.ssWithheldMinor, income.irsWithheldMinor];
    if (
        !['salary', 'self-employed'].includes(income.kind) ||
        amounts.some(
            (amount) => !Number.isSafeInteger(amount) || amount < 0 || amount > 1000000000,
        ) ||
        income.grossMinor === 0 ||
        income.ssWithheldMinor + income.irsWithheldMinor > income.grossMinor ||
        (income.kind === 'self-employed' && income.ssWithheldMinor !== 0)
    ) {
        throw new Error('Check the gross income and recorded withholding amounts.');
    }

    return income.grossMinor - income.ssWithheldMinor - income.irsWithheldMinor;
}

export function outstandingTax(notice: TaxNotice) {
    const paid = notice.payments.reduce((sum, payment) => sum + payment.amountMinor, 0);
    if (
        !validBusinessDate(notice.dueDate) ||
        !Number.isSafeInteger(notice.amountMinor) ||
        notice.amountMinor <= 0 ||
        notice.amountMinor > 1000000000 ||
        notice.payments.some(
            (payment) =>
                !Number.isSafeInteger(payment.amountMinor) ||
                payment.amountMinor <= 0 ||
                !validBusinessDate(payment.date),
        ) ||
        !Number.isSafeInteger(paid) ||
        paid > notice.amountMinor ||
        new Set(notice.payments.map((payment) => payment.id)).size !== notice.payments.length
    ) {
        throw new Error('Payments must be unique, positive, and within the notice balance.');
    }

    return notice.amountMinor - paid;
}

export function recordTaxPayment(notice: TaxNotice, payment: TaxPayment, asOf: string) {
    if (!validBusinessDate(asOf) || !validBusinessDate(payment.date) || payment.date > asOf)
        throw new Error('Choose a valid payment date on or before the sample date.');
    const updated = { ...notice, payments: [...notice.payments, payment] };
    outstandingTax(updated);

    return updated;
}

export function taxStatus(notice: TaxNotice, asOf: string) {
    if (outstandingTax(notice) === 0) return 'Paid';
    if (notice.dueDate < asOf) return 'Overdue';

    return notice.payments.length > 0 ? 'Part paid' : 'Due';
}

export function getMonthlyTaxNotices(notices: TaxNotice[], month: string, asOf: string) {
    const summary = { due: 0, count: 0, overdueCount: 0 };
    let firstOutstanding: TaxNotice | undefined;
    let outstandingCount = 0;
    for (const notice of notices) {
        if (!notice.dueDate.startsWith(`${month}-`)) continue;
        const outstanding = outstandingTax(notice);
        summary.count += 1;
        summary.due += outstanding;
        if (outstanding === 0) continue;
        outstandingCount += 1;
        if (notice.dueDate < asOf) summary.overdueCount += 1;
        if (!firstOutstanding || notice.dueDate < firstOutstanding.dueDate) {
            firstOutstanding = notice;
        }
    }

    return { ...summary, firstOutstanding, outstandingCount, overdue: summary.overdueCount > 0 };
}
