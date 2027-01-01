import type { Expense, DashboardData } from '@dashboard/model';

export function getBalanceActivity(data: DashboardData) {
    return {
        expenses: data.expenses.filter((expense) => !expense.splitPending),
        settlements: data.settlements.filter((settlement) => settlement.status === 'confirmed'),
    };
}

export function expenseImpact(expense: Expense, memberId: string) {
    const paid = expense.payerId === memberId ? expense.amountMinor : 0;
    const share = expense.shares.find((item) => item.memberId === memberId)?.amountMinor ?? 0;
    return { paid, share, change: paid - share };
}

export function getBalanceDetails(data: DashboardData) {
    const details = Object.fromEntries(
        data.members.map(({ id }) => [id, { paid: 0, sent: 0, share: 0, balance: 0, received: 0 }]),
    );
    const { expenses, settlements } = getBalanceActivity(data);
    for (const expense of expenses) {
        details[expense.payerId].paid += expense.amountMinor;
        for (const share of expense.shares) details[share.memberId].share += share.amountMinor;
    }
    for (const settlement of settlements) {
        details[settlement.senderId].sent += settlement.amountMinor;
        details[settlement.recipientId].received += settlement.amountMinor;
    }
    for (const detail of Object.values(details)) {
        detail.balance = detail.paid - detail.share + detail.sent - detail.received;
    }
    return details;
}

export type BalanceDetail = ReturnType<typeof getBalanceDetails>[string];

export function getBalances(data: DashboardData) {
    return Object.fromEntries(
        Object.entries(getBalanceDetails(data)).map(([id, detail]) => [id, detail.balance]),
    );
}
