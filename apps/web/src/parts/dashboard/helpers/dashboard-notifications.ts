import type { View, PaymentReview } from '@/parts/dashboard/const/navigation';
import type { getMonthlyTaxNotices } from '@/parts/dashboard/features/income/helpers/income';
import type { getDebtOverview } from '@/parts/dashboard/features/overview/helpers/get-debt-overview';

import type { DashboardData } from './finance';
import { getHouseholdPlan } from './household-plan';
import { formatMoney, formatMonth } from './finance';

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
    debt?: ReturnType<typeof getDebtOverview>;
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
