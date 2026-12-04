import { formatMoney } from '@dashboard/utils/money';
import { formatMonth } from '@dashboard/utils/month';
import type { DashboardData } from '@dashboard/model';
import type { View, PaymentReview } from '@dashboard/routes';
import type { getDebtSummary } from '@dashboard/debts/summary';
import { getHouseholdPlan } from '@dashboard/helpers/household-plan';
import type { getMonthlyTaxNotices } from '@dashboard/income/helpers/income';

export interface DashboardNotification {
    title: string;
    detail: string;
    action: string;
    overdue: boolean;
    onReview: () => void;
}

export function getDashboardNotifications({
    data,
    debt,
    month,
    taxes,
    navigate,
    reviewPayment,
}: {
    data: DashboardData;
    month: string;
    debt?: ReturnType<typeof getDebtSummary>;
    taxes?: ReturnType<typeof getMonthlyTaxNotices>;
    navigate: (view: View) => void;
    reviewPayment: (review: PaymentReview) => void;
}) {
    const next = debt?.next;
    const bills = data.workspace.kind === 'household' ? getHouseholdPlan(data, month) : null;
    const label = (period: string) => formatMonth(period, data.workspace.locale);
    const money = (amount: number) => formatMoney(amount, data.workspace);
    const notifications: DashboardNotification[] = [];

    if (next && (next.status === 'due' || next.status === 'overdue')) {
        const overdue = next.status === 'overdue';
        notifications.push({
            overdue,
            action: 'Review debt payments',
            title: overdue ? 'Debt payment overdue' : 'Debt payment due',
            onReview: () => reviewPayment({ view: 'debts', month: next.month }),
            detail: `${label(next.month)} · ${money(next.paymentMinor)} still to pay`,
        });
    }
    if (taxes?.firstOutstanding) {
        const { id } = taxes.firstOutstanding;
        notifications.push({
            overdue: taxes.overdue,
            action: 'Review tax notices',
            detail: `${label(month)} · ${money(taxes.due)} still to pay`,
            onReview: () => reviewPayment({ noticeId: id, view: 'income' }),
            title: taxes.overdue ? 'Overdue tax notices' : 'Unpaid tax notices',
        });
    }
    if (bills && bills.due > 0) {
        const overdue = bills.bills.some(({ payment, dueDate }) => !payment && dueDate < data.asOf);
        notifications.push({
            overdue,
            action: 'Review household bills',
            onReview: () => navigate('expenses'),
            detail: `${label(month)} · ${money(bills.due)} still to pay`,
            title: overdue ? 'Overdue household bills' : 'Unpaid household bills',
        });
    }
    return notifications.sort((a, b) => Number(b.overdue) - Number(a.overdue));
}
