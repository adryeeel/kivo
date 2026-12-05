import type { DebtPlan, DebtMonth } from '../model';
import { debtMonth, paidDebtIds, paymentStatus, scheduledDebtPayments } from '../payments';

export function getRepaymentRows(
    months: DebtMonth[],
    asOf: string,
    plan: DebtPlan,
    currentMonth: string,
) {
    return months.map((payment) => {
        const month = debtMonth(asOf, payment.month);
        const scheduled = scheduledDebtPayments(payment);
        const paid = paidDebtIds(plan, month, scheduled);
        const paidCount = scheduled.filter(({ debtId }) => paid.includes(debtId)).length;

        return {
            paid,
            month,
            payment,
            scheduled,
            paidCount,
            status: paymentStatus(month, currentMonth, paidCount === scheduled.length),
        };
    });
}

export type RepaymentRow = ReturnType<typeof getRepaymentRows>[number];

export function getRepaymentPage(
    rows: RepaymentRow[],
    selectedYear: string,
    statusFilter: string,
    page: number,
    pageSize: number,
) {
    const years = [...new Set(rows.map(({ month }) => month.slice(0, 4)))];
    const year = years.includes(selectedYear) ? selectedYear : 'all';
    const filtered = rows.filter(
        ({ month, status }) =>
            (year === 'all' || month.startsWith(year)) &&
            (statusFilter === 'all' || statusFilter === status),
    );
    const lastPage = Math.max(0, Math.ceil(filtered.length / pageSize) - 1);
    const shownPage = Math.min(page, lastPage);
    const start = shownPage * pageSize;
    const end = Math.min(start + pageSize, filtered.length);

    return {
        end,
        year,
        years,
        start,
        lastPage,
        shownPage,
        count: filtered.length,
        rows: filtered.slice(start, end),
    };
}
