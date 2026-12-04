import { projectDebt } from './projection';
import type { Debt, DebtPlan } from './model';
import { debtMonth, paymentStatus, nextUnpaidDebtMonth } from './payments';

interface DebtSummaryInput {
    asOf: string;
    debts: Debt[];
    debtPlan: DebtPlan;
}

export function getDebtSummary(data: DebtSummaryInput, currentMonth: string) {
    const { asOf, debtPlan } = data;
    const active = data.debts.filter((debt) => debt.balanceMinor > 0);
    const total = active.reduce((sum, debt) => sum + debt.balanceMinor, 0);
    const projection = total > 0 ? projectDebt(data.debts, debtPlan) : null;
    const months = projection?.status === 'paid-off' ? projection.months : [];
    const unpaid = nextUnpaidDebtMonth(months, asOf, debtPlan);
    const nextMonth = unpaid && debtMonth(asOf, unpaid.month);
    const next =
        unpaid && nextMonth
            ? {
                  month: nextMonth,
                  count: unpaid.payments.length,
                  paymentMinor: unpaid.paymentMinor,
                  status: paymentStatus(nextMonth, currentMonth, false),
                  firstDebtName: active.find(({ id }) => id === unpaid.payments[0].debtId)?.name,
              }
            : undefined;

    return {
        next,
        total,
        active: active.length,
        payoffMonth: months.length ? debtMonth(asOf, months.length) : undefined,
        settled:
            (!nextMonth || nextMonth > currentMonth) &&
            months.some(({ month }) => debtMonth(asOf, month) === currentMonth),
    };
}
