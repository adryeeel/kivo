import { it, vi, expect } from 'vitest';

import { mockDashboard } from '../../../const/mock-data';

import { renderBalances } from './utils/page';

it('shows amounts owed and opens the expanded view on request', async () => {
    const onViewAll = vi.fn<() => void>();
    const screen = await renderBalances(mockDashboard, false, onViewAll);

    await expect.element(screen.getByText('Alex (you)', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('€60', { exact: true }).first()).toBeVisible();
    await screen.getByRole('button', { name: 'View balances' }).click();

    expect(onViewAll).toHaveBeenCalledOnce();
});

it('shows settled members and explains the expanded balance calculation', async () => {
    const screen = await renderBalances({ ...mockDashboard, expenses: [], settlements: [] }, true);

    expect(screen.getByText('Settled up', { exact: true }).elements()).toHaveLength(3);
    expect(screen.getByText('€0', { exact: true }).elements()).toHaveLength(3);
    await expect.element(screen.getByText(/Shared expenses and confirmed payments/)).toBeVisible();
    await expect
        .element(screen.getByRole('button', { name: 'View balances' }))
        .not.toBeInTheDocument();
});
