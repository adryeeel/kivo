import { equalShares } from '../helpers/finance';
import type { Expense, Category, DashboardData } from '../helpers/finance';

const memberIds = ['alex', 'ana', 'leo'];

function expense(
    id: string,
    description: string,
    amountMinor: number,
    date: string,
    category: Category,
    payerId: string,
    billId?: string,
): Expense {
    return {
        id,
        date,
        payerId,
        category,
        description,
        amountMinor,
        ...(billId && { bill: { id: billId, month: date.slice(0, 7) } }),
        shares: equalShares(amountMinor, memberIds),
    };
}

export const mockDashboard: DashboardData = {
    debts: [],
    income: [],
    taxNotices: [],
    asOf: '2026-11-26',
    currentMemberId: 'alex',
    debtPlan: { monthlyBudgetMinor: 0, strategy: 'avalanche' },
    workspace: {
        currency: 'EUR',
        locale: 'en-IE',
        kind: 'household',
        id: 'family-demo',
        name: 'Our family',
        timezone: 'Europe/Lisbon',
    },
    months: [
        { budgetMinor: 0, value: '2026-12' },
        { value: '2026-11', budgetMinor: 180000 },
        { value: '2026-10', budgetMinor: 180000 },
        { value: '2026-09', budgetMinor: 170000 },
    ],
    members: [
        { id: 'alex', name: 'Alex', avatar: '/avatars/alex.webp' },
        { id: 'ana', name: 'Ana', avatar: '/avatars/ana.webp' },
        { id: 'leo', name: 'Leo', avatar: '/avatars/leo.webp' },
    ],
    contributions: [
        ...['alex', 'ana', 'leo'].map((memberId) => ({
            memberId,
            month: '2026-11',
            amountMinor: 60000,
        })),
        ...['alex', 'ana', 'leo'].map((memberId) => ({
            memberId,
            month: '2026-10',
            amountMinor: 60000,
        })),
        { memberId: 'alex', month: '2026-09', amountMinor: 56666 },
        { memberId: 'ana', month: '2026-09', amountMinor: 56667 },
        { memberId: 'leo', month: '2026-09', amountMinor: 56667 },
    ],
    settlements: [
        { senderId: 'ana', amountMinor: 21266, recipientId: 'alex', status: 'confirmed' },
        { senderId: 'leo', amountMinor: 32666, recipientId: 'alex', status: 'confirmed' },
        { senderId: 'ana', amountMinor: 18167, recipientId: 'alex', status: 'confirmed' },
        { senderId: 'leo', amountMinor: 29666, recipientId: 'alex', status: 'confirmed' },
        { senderId: 'ana', amountMinor: 18000, recipientId: 'alex', status: 'confirmed' },
        { senderId: 'leo', amountMinor: 30000, recipientId: 'alex', status: 'confirmed' },
    ],
    recurringBills: [
        {
            dueDay: 1,
            id: 'rent',
            name: 'Rent',
            category: 'Home',
            amountMinor: 90000,
            startMonth: '2026-09',
        },
        {
            dueDay: 5,
            id: 'internet',
            category: 'Home',
            amountMinor: 2800,
            name: 'Home internet',
            startMonth: '2026-10',
        },
        {
            dueDay: 19,
            id: 'electricity',
            amountMinor: 9000,
            name: 'Electricity',
            category: 'Utilities',
            startMonth: '2026-10',
        },
    ],
    goals: [
        {
            id: 'summer',
            savedMinor: 74000,
            targetMinor: 240000,
            name: 'A summer together',
            description: 'A little set aside for our next adventure.',
            history: [
                { month: '2026-09', savedMinor: 26000 },
                { month: '2026-10', savedMinor: 52000 },
                { month: '2026-11', savedMinor: 74000 },
            ],
        },
        {
            id: 'rainy-day',
            savedMinor: 135000,
            targetMinor: 300000,
            name: 'A little peace of mind',
            description: 'Our family’s rainy-day fund.',
            history: [
                { month: '2026-09', savedMinor: 90000 },
                { month: '2026-10', savedMinor: 115000 },
                { month: '2026-11', savedMinor: 135000 },
            ],
        },
    ],
    expenses: [
        expense('nov-7', 'The weekly shop', 9000, '2026-11-25', 'Groceries', 'ana'),
        expense('nov-6', 'Dinner at the neighbourhood place', 7200, '2026-11-23', 'Dining', 'leo'),
        expense('nov-5', 'Electricity', 8400, '2026-11-19', 'Utilities', 'alex', 'electricity'),
        expense('nov-4', 'Metro top-ups', 4200, '2026-11-16', 'Transport', 'alex'),
        expense('nov-3', 'Groceries for the weekend', 6400, '2026-11-12', 'Groceries', 'ana'),
        expense('nov-2', 'Home internet', 2800, '2026-11-05', 'Home', 'leo', 'internet'),
        expense('nov-1', 'November rent', 90000, '2026-11-01', 'Home', 'alex', 'rent'),
        expense('oct-6', 'October rent', 90000, '2026-10-01', 'Home', 'alex', 'rent'),
        expense('oct-5', 'Home internet', 3000, '2026-10-05', 'Home', 'alex', 'internet'),
        expense('oct-4', 'The big shop', 18000, '2026-10-11', 'Groceries', 'ana'),
        expense('oct-3', 'Electricity', 11000, '2026-10-18', 'Utilities', 'leo', 'electricity'),
        expense('oct-2', 'Sunday lunch together', 9000, '2026-10-24', 'Dining', 'ana'),
        expense('oct-1', 'Train tickets', 4500, '2026-10-29', 'Transport', 'leo'),
        expense('sep-3', 'September rent', 90000, '2026-09-01', 'Home', 'alex', 'rent'),
        expense('sep-2', 'Groceries', 24000, '2026-09-12', 'Groceries', 'ana'),
        expense('sep-1', 'A day by the sea', 12000, '2026-09-21', 'Dining', 'leo'),
    ],
};
