import { it, expect } from 'vitest';

import { mockDashboard } from '@/parts/dashboard/const/mock-data';
import { mockPersonalDashboard } from '@/parts/dashboard/const/personal-data';

import { renderPersonalExpenses } from './utils/page';

it('counts private spending and only the current member’s family share in the personal plan', async () => {
    const data = structuredClone(mockPersonalDashboard);
    const family = structuredClone(mockDashboard);
    data.months = [{ value: '2026-11', budgetMinor: 10000 }];
    data.expenses = [
        { ...data.expenses[0], amountMinor: 2500, date: '2026-11-01', category: 'Dining' },
    ];
    family.expenses = [
        {
            ...family.expenses[0],
            category: 'Home',
            amountMinor: 9000,
            date: '2026-11-01',
            shares: [
                { amountMinor: 3000, memberId: data.currentMemberId },
                { amountMinor: 6000, memberId: 'another-member' },
            ],
        },
    ];
    const screen = await renderPersonalExpenses(data, family);

    await expect.element(screen.getByRole('heading', { name: 'Your monthly plan' })).toBeVisible();
    await expect.element(screen.getByText('€55 spent', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('€45 left', { exact: true })).toBeVisible();
    await expect
        .element(screen.getByRole('region', { name: 'Budget by category' }).getByRole('list'))
        .toMatchTextContent('Home€30');
    await expect
        .element(screen.getByRole('heading', { name: 'Home contributions' }))
        .not.toBeInTheDocument();
});

it('shows recorded spending for a month with no budget without an overspend indicator', async () => {
    const data = structuredClone(mockPersonalDashboard);
    data.months = [{ budgetMinor: 0, value: '2026-11' }];
    const screen = await renderPersonalExpenses(data);

    await expect.element(screen.getByText('Not set', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('€594.08 spent', { exact: true })).toBeVisible();
    await expect.element(screen.getByRole('progressbar')).not.toBeInTheDocument();
});
