import type { Expense, HouseholdShares } from '@dashboard/finance';

export function getHouseholdShares(expenses: Expense[], memberId: string): HouseholdShares {
    const months: HouseholdShares = {};
    for (const { date, shares, category } of expenses) {
        const share = shares.find((item) => item.memberId === memberId);
        if (!share) continue;
        const month = (months[date.slice(0, 7)] ??= {});
        month[category] = (month[category] ?? 0) + share.amountMinor;
    }
    return months;
}
