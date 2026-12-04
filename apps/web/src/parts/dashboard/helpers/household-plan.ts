import { shiftMonth, daysInMonth } from '@dashboard/utils/month';
import type { DashboardData, RecurringBill } from '@dashboard/model';

export function isBillActive(bill: RecurringBill, month: string) {
    return bill.startMonth <= month && (!bill.endMonth || month < bill.endMonth);
}

export function getBillChangeMonth(data: DashboardData, id: string, month: string) {
    let effective = month > data.asOf.slice(0, 7) ? month : data.asOf.slice(0, 7);
    for (const { bill } of data.expenses) {
        if (bill?.id === id && bill.month >= effective) effective = shiftMonth(bill.month, 1);
    }
    return effective;
}

export function changeRecurringBill(
    data: DashboardData,
    id: string,
    month: string,
    replacement?: RecurringBill,
): DashboardData {
    const bills = data.recurringBills ?? [];
    if (
        getBillChangeMonth(data, id, month) !== month ||
        !bills.some((bill) => bill.id === id && isBillActive(bill, month))
    ) {
        return data;
    }

    // An edit or end applies from this month onward. Keep every earlier version.
    const recurringBills = bills
        .filter((bill) => bill.id !== id || bill.startMonth < month)
        .map((bill) =>
            bill.id === id && isBillActive(bill, month) ? { ...bill, endMonth: month } : bill,
        );
    if (replacement) {
        recurringBills.push({ ...replacement, id, startMonth: month, endMonth: undefined });
    }
    return { ...data, recurringBills };
}

export function getHouseholdPlan(data: DashboardData, month: string) {
    const payments = new Map(
        data.expenses
            .filter((expense) => expense.bill?.month === month)
            .map((expense) => [expense.bill?.id, expense]),
    );
    const days = daysInMonth(month);
    const bills = (data.recurringBills ?? [])
        .filter((bill) => isBillActive(bill, month))
        .toSorted((a, b) => a.dueDay - b.dueDay || a.name.localeCompare(b.name))
        .map((bill) => ({
            bill,
            payment: payments.get(bill.id),
            dueDate: `${month}-${String(Math.min(bill.dueDay, days)).padStart(2, '0')}`,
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
