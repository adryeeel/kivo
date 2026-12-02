import { page } from 'vitest/browser';
import { it, vi, expect } from 'vitest';

import { renderDashboard } from './utils/page';
it('adds and reconciles a private debt without changing spending or family balances', async () => {
    const screen = await renderDashboard();
    await screen.getByRole('button', { name: /^Switch space:/ }).click();
    await page.getByRole('menuitemradio', { exact: true, name: 'Personal' }).click();
    await screen.getByRole('button', { name: 'View debts' }).click();
    await screen.getByRole('button', { exact: true, name: 'Add debt' }).click();
    let dialog = page.getByRole('dialog', { name: 'Add a debt' });
    await dialog.getByLabelText('Debt name').fill('A private study loan');
    await dialog.getByLabelText('Outstanding balance (EUR)').fill('300');
    await dialog.getByLabelText('Fixed annual interest (%)').fill('0');
    await dialog.getByLabelText('Minimum monthly payment (EUR)').fill('50');
    await dialog.getByRole('button', { name: 'Save sample debt' }).dblClick();
    await expect.element(screen.getByText('€10,560', { exact: true }).first()).toBeVisible();
    await screen.getByRole('button', { name: 'Review payoff plan' }).click();
    const planner = page.getByRole('dialog', { name: 'Build your payoff plan' });
    await expect.element(planner.getByLabelText('Monthly debt budget (EUR)')).toHaveValue('550.00');
    await planner.getByRole('button', { name: 'Done' }).click();
    await screen.getByRole('button', { name: 'Update A private study loan' }).click();
    dialog = page.getByRole('dialog', { name: 'Update debt' });
    await dialog.getByLabelText('Outstanding balance (EUR)').fill('0.00');
    await dialog.getByRole('button', { name: 'Save sample debt' }).click();
    await expect.element(screen.getByText('€10,260', { exact: true }).first()).toBeVisible();
    await expect.element(screen.getByText('Paid off', { exact: true })).toBeVisible();

    await screen.getByRole('button', { name: /^Switch space:/ }).click();
    await page.getByRole('menuitemradio', { exact: true, name: 'Family' }).click();
    await expect
        .element(
            screen
                .getByRole('region', { name: 'Monthly spending' })
                .getByText('€1,280', { exact: true }),
        )
        .toBeVisible();
    await expect
        .element(
            screen
                .getByRole('navigation', { name: 'Family dashboard' })
                .getByRole('button', { exact: true, name: 'Debts' }),
        )
        .not.toBeInTheDocument();
    await expect
        .element(screen.getByText('A private study loan', { exact: true }))
        .not.toBeInTheDocument();
    await screen.getByRole('button', { name: /^Switch space:/ }).click();
    await page.getByRole('menuitemradio', { exact: true, name: 'Personal' }).click();
    await expect.element(screen.getByText('€167.40', { exact: true })).toBeVisible();
    await screen.getByRole('button', { name: 'View debts' }).click();
    await expect
        .element(screen.getByRole('heading', { name: 'A private study loan' }))
        .toBeVisible();
});

it('opens the exact payment month and tax notice from Personal Overview', async () => {
    vi.setSystemTime(new Date('2026-12-15T12:00:00Z'));
    try {
        const screen = await renderDashboard();
        await screen.getByRole('button', { name: /^Switch space:/ }).click();
        await page.getByRole('menuitemradio', { exact: true, name: 'Personal' }).click();
        await expect
            .element(screen.getByRole('button', { name: 'Switch space: Personal' }))
            .toHaveFocus();
        await screen
            .getByRole('button', { name: /Review debt payments for December 2026/ })
            .click();

        const month = screen.getByRole('button', { name: 'Payment breakdown for December 2026' });
        await expect.element(month).toHaveAttribute('aria-expanded', 'true');
        await expect.element(month).toHaveFocus();
        const schedule = screen.getByRole('table', { name: 'Monthly payment accrual' });
        await expect
            .element(schedule.getByRole('checkbox', { name: /Everyday credit card/ }))
            .toBeVisible();

        await screen
            .getByRole('navigation', { name: 'Personal dashboard' })
            .getByRole('button', { exact: true, name: 'Overview' })
            .click();
        await screen
            .getByRole('button', { name: /Review tax notice: SS contribution notice/ })
            .click();

        await expect
            .element(screen.getByRole('heading', { exact: true, name: 'SS contribution notice' }))
            .toHaveFocus();
        await expect
            .element(
                screen.getByRole('button', { name: 'Record payment for SS contribution notice' }),
            )
            .toBeVisible();
    } finally {
        vi.useRealTimers();
    }
});
