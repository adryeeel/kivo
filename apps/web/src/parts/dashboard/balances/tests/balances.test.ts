import { it, expect } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { mockDashboard } from '@dashboard/preview/mock-data';

import { setViewport } from '@/tests/helpers/browser';

import { renderBalances } from './utils/page';

it('shows amounts owed and opens the expanded view on request', async () => {
    const screen = await renderBalances(mockDashboard, false);

    await expect.element(screen.getByText('Alex (you)', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('€60', { exact: true }).first()).toBeVisible();
    await expect
        .element(screen.getByRole('link', { name: 'View balances' }))
        .toHaveAttribute('href', '/dashboard/family/balances');
});

it('shows settled members and explains the expanded balance calculation', async () => {
    await setViewport(320, 844);
    const screen = await renderBalances({ ...mockDashboard, expenses: [], settlements: [] }, true);

    expect(screen.getByText('Settled up', { exact: true }).elements()).toHaveLength(3);
    expect(screen.getByText('€0', { exact: true }).elements()).toHaveLength(3);
    await expect
        .element(page.getByText(/Shared expenses and confirmed payments/))
        .not.toBeInTheDocument();
    const info = screen.getByRole('button', { name: 'About family balances' });
    await info.click();
    const popup = page.getByRole('dialog', { name: 'About family balances' });
    await expect.element(popup).toMatchTextContent('Shared expenses and confirmed payments');
    await userEvent.keyboard('{Escape}');
    await expect.element(info).toHaveFocus();
    await expect
        .element(screen.getByRole('link', { name: 'View balances' }))
        .not.toBeInTheDocument();
});

it('suggests who should repay whom and explains the expenses behind it', async () => {
    const screen = await renderBalances(mockDashboard, true);
    const suggestions = screen.getByRole('region', { name: 'Suggested repayments' });
    await expect.element(suggestions).toMatchTextContent(/Ana.*Alex.*€60/);

    const activity = screen.getByRole('region', { name: 'Balance activity' });
    await expect.element(activity).toMatchTextContent('across all months');
    const expense = activity.getByRole('button', { name: /The weekly shop/ });
    await expect.element(expense).toHaveAttribute('aria-expanded', 'false');
    expense.element().focus();
    await userEvent.keyboard('{Enter}');
    await expect.element(activity.getByText('€30', { exact: true }).first()).toBeVisible();
    await expect.element(expense).toHaveAttribute('aria-expanded', 'true');
    const next = activity.getByRole('button', { name: /Paid by/ }).nth(1);
    await next.click();
    await expect.element(expense).toHaveAttribute('aria-expanded', 'false');
    await expect.element(next).toHaveAttribute('aria-expanded', 'true');
});
