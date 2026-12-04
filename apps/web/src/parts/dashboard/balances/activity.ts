import type { DashboardData } from '@dashboard/model';

export function getBalanceActivity(data: DashboardData) {
    return {
        expenses: data.expenses.filter((expense) => !expense.splitPending),
        settlements: data.settlements.filter((settlement) => settlement.status === 'confirmed'),
    };
}

export function getBalances(data: DashboardData) {
    const balances = Object.fromEntries(data.members.map((member) => [member.id, 0]));

    const { expenses, settlements } = getBalanceActivity(data);
    for (const expense of expenses) {
        balances[expense.payerId] += expense.amountMinor;
        for (const share of expense.shares) balances[share.memberId] -= share.amountMinor;
    }

    for (const settlement of settlements) {
        balances[settlement.senderId] += settlement.amountMinor;
        balances[settlement.recipientId] -= settlement.amountMinor;
    }

    return balances;
}
