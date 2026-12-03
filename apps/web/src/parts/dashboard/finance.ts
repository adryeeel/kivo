import type { Debt, DebtPlan } from './debts/helpers/debt';
import type { Income, TaxNotice, HouseholdContribution } from './income/helpers/income';

export interface Member {
    id: string;
    name: string;
    avatar: string;
}

export const categories = [
    'Home',
    'Groceries',
    'Utilities',
    'Dining',
    'Transport',
    'Other',
] as const;
export type Category = (typeof categories)[number];
export type HouseholdShares = Partial<Record<string, Partial<Record<Category, number>>>>;

export interface Expense {
    id: string;
    description: string;
    amountMinor: number;
    date: string;
    category: Category;
    payerId: string;
    shares: { memberId: string; amountMinor: number }[];
    bill?: { id: string; month: string };
    splitPending?: true;
}

export interface RecurringBill {
    id: string;
    name: string;
    category: Category;
    amountMinor: number;
    startMonth: string;
    endMonth?: string;
    dueDay: number;
}

export interface Goal {
    id: string;
    name: string;
    description: string;
    targetMinor: number;
    savedMinor: number;
    history?: { month: string; savedMinor: number }[];
}

export interface DashboardData {
    workspace: {
        id: string;
        name: string;
        kind: 'household' | 'personal';
        currency: string;
        locale: string;
        timezone: string;
    };
    currentMemberId: string;
    asOf: string;
    income: Income[];
    taxNotices: TaxNotice[];
    contributions: HouseholdContribution[];
    debts: Debt[];
    debtPlan: DebtPlan;
    months: { value: string; budgetMinor?: number }[];
    members: Member[];
    expenses: Expense[];
    recurringBills?: RecurringBill[];
    goals: Goal[];
    settlements: {
        senderId: string;
        recipientId: string;
        amountMinor: number;
        status: 'confirmed' | 'pending';
    }[];
}

export type Hub = 'family' | 'personal';
export type DashboardSnapshot = Record<Hub, DashboardData>;

export function formatMoney(amountMinor: number, workspace: DashboardData['workspace']) {
    return new Intl.NumberFormat(workspace.locale, {
        style: 'currency',
        maximumFractionDigits: 2,
        currency: workspace.currency,
        minimumFractionDigits: amountMinor % 100 === 0 ? 0 : 2,
    }).format(amountMinor / 100);
}

export function formatMonth(month: string, locale: string, monthStyle: 'short' | 'long' = 'long') {
    return new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        timeZone: 'UTC',
        month: monthStyle,
    }).format(new Date(`${month}-01T12:00:00Z`));
}

export function cumulativeSpending(expenses: Expense[], month: string) {
    const days = daysInMonth(month);
    const daily = Array<number>(days + 1).fill(0);

    for (const expense of expenses) {
        if (expense.date.startsWith(`${month}-`))
            daily[Number(expense.date.slice(8))] += expense.amountMinor;
    }
    for (let day = 1; day <= days; day++) daily[day] += daily[day - 1];

    return daily;
}

export function daysInMonth(month: string) {
    const date = new Date(`${month}-01T12:00:00Z`);
    date.setUTCMonth(date.getUTCMonth() + 1, 0);
    return date.getUTCDate();
}

export function shiftMonth(month: string, offset: number) {
    const date = new Date(`${month}-01T12:00:00Z`);
    date.setUTCMonth(date.getUTCMonth() + offset);
    return date.toISOString().slice(0, 7);
}

export function parseAmount(value: unknown) {
    if (typeof value !== 'string' || !/^\d{1,8}(\.\d{1,2})?$/.test(value)) return null;

    const [whole, fraction = ''] = value.split('.');
    const amount = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));

    return amount > 0 && amount <= 1_000_000_000 ? amount : null;
}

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
