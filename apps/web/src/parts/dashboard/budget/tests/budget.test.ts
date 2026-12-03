import { it, expect } from 'vitest';
import { mockDashboard } from '@dashboard/preview/mock-data';
import { mockPersonalDashboard } from '@dashboard/preview/personal-data';

import { renderBudget } from './utils/page';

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
    const screen = await renderBudget(data, family);

    await expect.element(screen.getByRole('heading', { name: 'Your monthly plan' })).toBeVisible();
    await expect.element(screen.getByText('€55 spent', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('€45 left', { exact: true })).toBeVisible();
    await expect.element(screen.getByRole('list')).toMatchTextContent('Home€30');
    await expect
        .element(screen.getByRole('heading', { name: 'Home contributions' }))
        .not.toBeInTheDocument();
});
