import { it, vi, expect } from 'vitest';

import { mockPersonalDashboard } from '@/parts/dashboard/const/personal-data';

import { renderOverview, OverviewSubject } from './utils/page';

it('separates the selected month’s take-home, withholding and unpaid tax notices', async () => {
    const screen = await renderOverview({ data: mockPersonalDashboard });
    const income = screen.getByRole('region', { name: 'Income & taxes' });

    await expect.element(income.getByText('€2,830.50', { exact: true })).toBeVisible();
    await expect.element(income.getByText('€3,550', { exact: true })).toBeVisible();
    await expect.element(income.getByText('€719.50', { exact: true })).toBeVisible();
    await expect.element(income.getByRole('note').getByText('€394.58')).toBeVisible();
    await expect
        .element(income.getByRole('button', { name: /Review tax notice: SS contribution notice/ }))
        .toBeVisible();
    await expect.element(income.getByRole('note').getByText('2 notices · 1 overdue')).toBeVisible();
    await expect
        .element(income.getByRole('button', { name: 'View family expenses' }))
        .not.toBeInTheDocument();

    await screen.rerender(<OverviewSubject data={mockPersonalDashboard} month='2026-10' />);
    await expect.element(income.getByText('€2,074', { exact: true })).toBeVisible();
    await expect.element(income.getByText('No notices due')).toBeVisible();
});

it('shows only the still-unpaid debt amounts and confirms when the month is settled', async () => {
    vi.setSystemTime(new Date('2026-12-15T12:00:00Z'));
    try {
        const data = structuredClone(mockPersonalDashboard);
        data.debtPlan.paidPayments = { '2026-12': ['card'] };
        const screen = await renderOverview({ data });
        const debts = screen.getByRole('region', { name: 'Debts' });

        await expect.element(debts.getByText('€10,260', { exact: true })).toBeVisible();
        await expect.element(debts.getByRole('note').getByText('Payment due')).toBeVisible();
        await expect.element(debts.getByText('December 2026 · 2 debts')).toBeVisible();
        await expect.element(debts.getByText('€290', { exact: true })).toBeVisible();
        await expect.element(debts.getByText('August 2028', { exact: true })).toBeVisible();
        await expect.element(debts.getByText('Monthly budget', { exact: true })).toBeVisible();

        await screen.rerender(
            <OverviewSubject
                data={{
                    ...data,
                    debtPlan: {
                        ...data.debtPlan,
                        paidPayments: { '2026-12': ['card', 'loan', 'laptop'] },
                    },
                }}
            />,
        );
        await expect.element(debts.getByText('All settled for the month')).toBeVisible();
        await expect.element(debts.getByText(/^January 2027 ·/)).toBeVisible();
        await expect.element(debts.getByText('Upcoming payment', { exact: true })).toBeVisible();
        await expect.element(debts.getByText('€10,260', { exact: true })).toBeVisible();
    } finally {
        vi.useRealTimers();
    }
});
