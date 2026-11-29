import { it, expect } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { renderDebts } from './utils/page';
it('recalculates payoff, interest, and a target-term payment from the same debt ledger', async () => {
    const screen = await renderDebts();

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
