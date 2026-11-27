import { it, expect } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { setViewport, enlargeText } from '@/tests/helpers/browser';

import { renderDashboard } from './utils/page';

it('recalculates payoff, interest, and a target-term payment from the same debt ledger', async () => {
    const screen = await renderDashboard();
    await screen.getByRole('combobox', { name: 'Select workspace' }).click();
    await page.getByRole('option', { exact: true, name: 'Personal' }).click();
    await screen.getByRole('button', { name: 'View payoff plan' }).click();

    await expect.element(screen.getByRole('heading', { level: 1, name: 'Debts' })).toBeVisible();
    await expect.element(screen.getByText('August 2028', { exact: true }).first()).toBeVisible();
    await expect.element(screen.getByText('€832.45', { exact: true })).toBeVisible();
    await screen.getByLabelText('Monthly debt budget (EUR)').fill('800');
    await expect.element(screen.getByText('14 monthly payments')).toBeVisible();
    await expect.element(screen.getByText('€526.80', { exact: true })).toBeVisible();

    await screen.getByLabelText('Monthly debt budget (EUR)').fill('100');
    await expect.element(screen.getByRole('alert')).toMatchTextContent('below the €365');
    await expect.element(screen.getByText('Review your plan')).toBeVisible();
    await expect
        .element(screen.getByRole('button', { name: 'View monthly schedule' }))
        .toBeDisabled();

    await screen.getByRole('combobox', { name: 'Want a target instead?' }).click();
    await page.getByRole('option', { exact: true, name: 'Debt-free within 12 months' }).click();
    await screen.getByRole('button', { name: 'Use this monthly amount' }).click();
    await expect.element(screen.getByLabelText('Monthly debt budget (EUR)')).toHaveValue('893.80');
    await expect.element(screen.getByText('12 monthly payments')).toBeVisible();
    await screen.getByRole('button', { name: 'View monthly schedule' }).click();
    const schedule = page.getByRole('dialog', { name: 'Monthly repayment schedule' });
    await expect.element(schedule.getByRole('heading', { name: 'December 2026' })).toBeVisible();
    await expect.element(schedule.getByText('€85.90', { exact: true }).first()).toBeInTheDocument();
    await expect.element(schedule.getByRole('button', { name: 'Next 12 months' })).toBeDisabled();
    expect(
        getComputedStyle(document.querySelector('[data-slot="dialog-overlay"]')!).backdropFilter,
    ).toMatch(/blur\([1-9]/);
    await userEvent.keyboard('{Escape}');
    await expect
        .element(screen.getByRole('button', { name: 'View monthly schedule' }))
        .toHaveFocus();
});

it('adds and reconciles a private debt without changing spending or family balances', async () => {
    const screen = await renderDashboard();
    await screen.getByRole('combobox', { name: 'Select workspace' }).click();
    await page.getByRole('option', { exact: true, name: 'Personal' }).click();
    await screen.getByRole('button', { name: 'View payoff plan' }).click();
    await screen.getByRole('button', { exact: true, name: 'Add debt' }).click();
    let dialog = page.getByRole('dialog', { name: 'Add a debt' });
    await dialog.getByLabelText('Debt name').fill('A private study loan');
    await dialog.getByLabelText('Outstanding balance (EUR)').fill('300');
    await dialog.getByLabelText('Fixed annual interest (%)').fill('0');
    await dialog.getByLabelText('Minimum monthly payment (EUR)').fill('50');
    await dialog.getByRole('button', { name: 'Save sample debt' }).dblClick();
    await expect.element(screen.getByText('€10,560', { exact: true }).first()).toBeVisible();
    await screen.getByRole('button', { name: 'Update A private study loan' }).click();
    dialog = page.getByRole('dialog', { name: 'Update debt' });
    await dialog.getByLabelText('Outstanding balance (EUR)').fill('0.00');
    await dialog.getByRole('button', { name: 'Save sample debt' }).click();
    await expect.element(screen.getByText('€10,260', { exact: true }).first()).toBeVisible();
    await expect.element(screen.getByText('Paid off', { exact: true })).toBeVisible();

    await screen.getByRole('combobox', { name: 'Select workspace' }).click();
    await page.getByRole('option', { exact: true, name: 'Family' }).click();
    await expect.element(screen.getByText('€1,280', { exact: true })).toBeVisible();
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
    await screen.getByRole('combobox', { name: 'Select workspace' }).click();
    await page.getByRole('option', { exact: true, name: 'Personal' }).click();
    await expect.element(screen.getByText('€167.40', { exact: true })).toBeVisible();
    await screen.getByRole('button', { name: 'View payoff plan' }).click();
    await expect
        .element(screen.getByRole('heading', { name: 'A private study loan' }))
        .toBeVisible();
});

it('keeps the personal debt planner and editor usable at 320px with enlarged text', async () => {
    await setViewport(320, 844);
    enlargeText();
    const screen = await renderDashboard();
    await screen.getByRole('banner').getByRole('button', { name: 'Open sidebar' }).click();
    const sidebar = page.getByRole('dialog', { name: 'Dashboard navigation' });
    await sidebar.getByRole('combobox', { name: 'Select workspace' }).click();
    await page.getByRole('option', { exact: true, name: 'Personal' }).click();
    await sidebar.getByRole('button', { exact: true, name: 'Debts' }).click();
    await expect
        .element(screen.getByRole('heading', { name: 'Build your payoff plan' }))
        .toBeVisible();
    expect(document.documentElement.scrollWidth).toBe(320);
    await expect
        .element(screen.getByRole('navigation', { name: 'Mobile dashboard' }))
        .toBeVisible();
    await screen.getByRole('button', { exact: true, name: 'Add debt' }).click();
    const dialog = page.getByRole('dialog', { name: 'Add a debt' });
    const popup = dialog.element();
    expect(popup.scrollWidth).toBeLessThanOrEqual(popup.clientWidth);
    await dialog.getByLabelText('Debt name').fill('Test');
    await dialog.getByLabelText('Outstanding balance (EUR)').fill('100');
    await dialog.getByLabelText('Fixed annual interest (%)').fill('101');
    await dialog.getByLabelText('Minimum monthly payment (EUR)').fill('10');
    await dialog.getByRole('button', { name: 'Save sample debt' }).click();
    await expect.element(dialog.getByRole('alert')).toMatchTextContent('between 0 and 100%');
});
