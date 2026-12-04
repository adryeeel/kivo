import { page, userEvent } from 'vitest/browser';
import { it, vi, expect, onTestFinished } from 'vitest';

import { setViewport } from '@/tests/helpers/browser';

import { renderDashboard } from './utils/page';

function renderDashboardAtReviewDate() {
    vi.setSystemTime(new Date('2026-12-15T12:00:00Z'));
    onTestFinished(() => {
        vi.useRealTimers();
    });

    return renderDashboard();
}

it('shows space-specific notifications and focuses the reviewed payment on a phone', async () => {
    await setViewport(320, 900);
    const screen = await renderDashboardAtReviewDate();
    const header = screen.getByRole('banner');
    const familyBell = header.getByRole('button', { exact: true, name: 'Notifications' });
    const messages = page.getByRole('dialog', { name: 'Notifications' });
    await familyBell.click();
    await expect.element(messages.getByText('You’re all caught up.')).toBeVisible();

    await userEvent.keyboard('{Escape}');
    await expect.element(familyBell).toHaveFocus();

    await header.getByRole('button', { name: 'Open sidebar' }).click();
    const sidebar = page.getByRole('dialog', { name: 'Sidebar' });
    await sidebar.getByRole('button', { name: 'Switch space: Family' }).click();
    await page.getByRole('menuitemradio', { exact: true, name: 'Personal' }).click();
    await expect.element(sidebar).not.toBeInTheDocument();

    await header.getByRole('button', { name: 'Notifications, 2 pending' }).click();
    const debt = messages.getByRole('button', { name: /Review debt payments/ });
    await expect.element(messages.getByText('Overdue tax notices')).toBeVisible();
    await expect.element(messages.getByText('Debt payment due')).toBeVisible();
    await debt.click();

    await expect.element(messages).not.toBeInTheDocument();
    const breakdown = screen.getByRole('button', {
        name: 'Payment breakdown for December 2026',
    });
    await expect.element(breakdown).toHaveAttribute('aria-expanded', 'true');
    await expect.element(breakdown).toHaveFocus();
});

it('reopens the reviewed schedule and removes the alert once the debt is settled', async () => {
    const screen = await renderDashboardAtReviewDate();
    const header = screen.getByRole('banner');
    await screen.getByRole('button', { name: 'Switch space: Family' }).click();
    await page.getByRole('menuitemradio', { exact: true, name: 'Personal' }).click();
    await expect
        .element(screen.getByRole('button', { name: 'Switch space: Personal' }))
        .toHaveFocus();

    const personalBell = header.getByRole('button', { name: 'Notifications, 2 pending' });
    const messages = page.getByRole('dialog', { name: 'Notifications' });
    const reviewDebt = messages.getByRole('button', { name: /Review debt payments/ });
    const breakdown = screen.getByRole('button', {
        name: 'Payment breakdown for December 2026',
    });
    await personalBell.click();
    await reviewDebt.click();
    await expect.element(messages).not.toBeInTheDocument();
    await expect.element(breakdown).toHaveFocus();

    await breakdown.click();
    await expect.element(breakdown).toHaveAttribute('aria-expanded', 'false');
    await personalBell.click();
    await reviewDebt.click();
    await expect.element(breakdown).toHaveAttribute('aria-expanded', 'true');
    await expect.element(breakdown).toHaveFocus();

    const table = screen.getByRole('table', { name: 'Monthly payment accrual' });
    for (const payment of table.getByRole('checkbox').all()) await payment.click();

    await header.getByRole('button', { name: 'Notifications, 1 pending' }).click();
    await expect.element(reviewDebt).not.toBeInTheDocument();
    await messages.getByRole('button', { name: /Review tax notices/ }).click();
    await expect.element(messages).not.toBeInTheDocument();
    await expect
        .element(screen.getByRole('heading', { exact: true, name: 'SS contribution notice' }))
        .toHaveFocus();
});
