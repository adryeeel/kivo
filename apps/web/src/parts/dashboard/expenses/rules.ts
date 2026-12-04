import type { DashboardData } from '@dashboard/model';

export function isExpenseDate(date: string, data: DashboardData) {
    return (
        /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        !Number.isNaN(Date.parse(date)) &&
        new Date(`${date}T12:00:00Z`).toISOString().slice(0, 10) === date &&
        date <= data.asOf &&
        data.months.some(({ value }) => value === date.slice(0, 7))
    );
}

export function equalShares(amountMinor: number, memberIds: string[]) {
    if (
        !Number.isSafeInteger(amountMinor) ||
        amountMinor <= 0 ||
        memberIds.length === 0 ||
        new Set(memberIds).size !== memberIds.length
    ) {
        throw new Error('A positive amount and unique participants are required.');
    }

    return memberIds.map((memberId, index) => ({
        memberId,
        amountMinor:
            Math.floor(amountMinor / memberIds.length) +
            (index < amountMinor % memberIds.length ? 1 : 0),
    }));
}
