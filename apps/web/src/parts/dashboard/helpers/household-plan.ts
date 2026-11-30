import type { DashboardData } from './finance';

export function getHouseholdPlan(data: DashboardData, month: string) {
    const payments = new Map(
        data.expenses
            .filter((expense) => expense.bill?.month === month)
            .map((expense) => [expense.bill?.id, expense]),
    );
    const days = new Date(`${month}-01T12:00:00Z`);
    days.setUTCMonth(days.getUTCMonth() + 1, 0);
    const bills = (data.recurringBills ?? [])
        .filter((bill) => bill.startMonth <= month)
        .toSorted((a, b) => a.dueDay - b.dueDay || a.name.localeCompare(b.name))
        .map((bill) => ({
            bill,
            payment: payments.get(bill.id),
            dueDate: `${month}-${String(Math.min(bill.dueDay, days.getUTCDate())).padStart(2, '0')}`,
        }));

    return {
        bills,
        planned: bills.reduce((sum, { bill }) => sum + bill.amountMinor, 0),
        paid: bills.reduce((sum, { payment }) => sum + (payment?.amountMinor ?? 0), 0),
        due: bills.reduce((sum, { bill, payment }) => sum + (payment ? 0 : bill.amountMinor), 0),
        oneOff: data.expenses.reduce(
            (sum, expense) =>
                sum + (!expense.bill && expense.date.startsWith(month) ? expense.amountMinor : 0),
            0,
        ),
    };
}
