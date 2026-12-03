import type { Expense, DashboardData } from '@/parts/dashboard/helpers/finance';
import { mockIncome, mockTaxNotices } from '@/parts/dashboard/features/income/const/mock-data';

const expenses: Omit<Expense, 'payerId' | 'shares'>[] = [
    {
        amountMinor: 450,
        date: '2026-11-26',
        category: 'Dining',
        id: 'personal-nov-5',
        description: 'Coffee & a quiet morning',
    },
    {
        amountMinor: 8900,
        category: 'Other',
        date: '2026-11-24',
        id: 'personal-nov-4',
        description: 'New headphones',
    },
    {
        amountMinor: 1690,
        date: '2026-11-20',
        category: 'Dining',
        id: 'personal-nov-3',
        description: 'Lunch at work',
    },
    {
        amountMinor: 2500,
        category: 'Other',
        date: '2026-11-14',
        id: 'personal-nov-2',
        description: 'A book for the weekend',
    },
    {
        amountMinor: 3200,
        category: 'Other',
        date: '2026-11-02',
        id: 'personal-nov-1',
        description: 'Monthly gym pass',
    },
    {
        amountMinor: 9900,
        category: 'Other',
        date: '2026-10-18',
        id: 'personal-oct-2',
        description: 'A new pair of trainers',
    },
    {
        amountMinor: 3200,
        category: 'Other',
        date: '2026-10-02',
        id: 'personal-oct-1',
        description: 'Monthly gym pass',
    },
    {
        amountMinor: 3200,
        category: 'Other',
        date: '2026-09-02',
        id: 'personal-sep-1',
        description: 'Monthly gym pass',
    },
];

export const mockPersonalDashboard: DashboardData = {
    settlements: [],
    contributions: [],
    income: mockIncome,
    asOf: '2026-11-26',
    currentMemberId: 'alex',
    taxNotices: mockTaxNotices,
    debtPlan: { strategy: 'avalanche', monthlyBudgetMinor: 55000 },
    members: [{ id: 'alex', name: 'Alex', avatar: '/avatars/alex.webp' }],
    expenses: expenses.map((expense) => ({
        ...expense,
        payerId: 'alex',
        shares: [{ memberId: 'alex', amountMinor: expense.amountMinor }],
    })),
    months: [
        { value: '2026-11', budgetMinor: 120000 },
        { value: '2026-10', budgetMinor: 120000 },
        { value: '2026-09', budgetMinor: 110000 },
    ],
    workspace: {
        currency: 'EUR',
        locale: 'en-IE',
        kind: 'personal',
        name: 'Personal',
        id: 'personal-demo',
        timezone: 'Europe/Lisbon',
    },
    goals: [
        {
            savedMinor: 125000,
            targetMinor: 300000,
            name: 'Emergency fund',
            id: 'personal-emergency',
            description: 'A buffer for unexpected expenses.',
        },
        {
            savedMinor: 24000,
            targetMinor: 60000,
            id: 'personal-bike',
            name: 'Bike upgrade',
            description: 'Set aside a little for a new ride.',
        },
    ],
    debts: [
        {
            id: 'card',
            kind: 'credit-card',
            annualRateBps: 1990,
            balanceMinor: 248000,
            minimumPaymentMinor: 7500,
            name: 'Everyday credit card',
        },
        {
            id: 'loan',
            kind: 'loan',
            annualRateBps: 790,
            balanceMinor: 680000,
            name: 'Personal loan',
            minimumPaymentMinor: 22000,
        },
        {
            id: 'laptop',
            annualRateBps: 0,
            kind: 'instalment',
            balanceMinor: 98000,
            minimumPaymentMinor: 7000,
            name: 'Laptop instalments',
        },
    ],
};
