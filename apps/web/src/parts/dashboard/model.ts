import type { Debt, DebtPlan } from '@dashboard/debts/model';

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
