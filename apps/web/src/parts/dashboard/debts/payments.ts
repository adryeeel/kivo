import { shiftMonth } from '@dashboard/utils/month';

import type { DebtPlan, DebtMonth, DebtPayment } from './model';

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
