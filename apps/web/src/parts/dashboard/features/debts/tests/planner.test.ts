import { it, expect } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { setViewport } from '@/tests/helpers/browser';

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

    await screen.getByRole('button', { name: 'Plan by payoff date' }).click();
    await screen.getByRole('combobox', { name: 'Target payoff term' }).click();
    await page.getByRole('option', { exact: true, name: 'Debt-free within 12 months' }).click();
    await screen.getByRole('button', { name: 'Use this monthly amount' }).click();
    await expect.element(screen.getByLabelText('Monthly debt budget (EUR)')).toHaveValue('893.80');
    await expect.element(screen.getByText('12 monthly payments')).toBeVisible();
    await screen.getByRole('button', { name: 'View monthly schedule' }).click();
    const schedule = page.getByRole('dialog', { name: 'Monthly repayment schedule' });
    await expect.element(schedule.getByRole('button', { name: 'Close schedule' })).toHaveFocus();
    const firstPayment = schedule.getByRole('button', {
        name: 'Payment breakdown for December 2026',
    });
    await firstPayment.click();
    await expect.element(schedule.getByText('€85.90', { exact: true })).toBeVisible();
    await expect
        .element(schedule.getByRole('combobox', { name: 'Schedule period' }))
        .not.toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await expect.element(schedule).not.toBeInTheDocument();
    await expect
        .element(screen.getByRole('button', { name: 'View monthly schedule' }))
        .toHaveFocus();
});

it('keeps amounts readable on phones and can jump directly to the projected payoff', async () => {
    await setViewport(320, 600);
    const screen = await renderDebts();
    await screen.getByRole('button', { name: 'View monthly schedule' }).click();
    const schedule = page.getByRole('dialog', { name: 'Monthly repayment schedule' });

    await expect.element(schedule.getByText('August 2028', { exact: true })).toBeVisible();
    await expect
        .element(schedule.getByRole('progressbar'))
        .not.toHaveAttribute('aria-valuenow', '100');
    const details = schedule.getByRole('button', { name: 'Payment breakdown for December 2026' });
    await details.click();
    await expect.element(details).toHaveAttribute('aria-expanded', 'true');
    await expect.element(schedule.getByText('€85.90', { exact: true })).toBeVisible();
    await expect.element(schedule.getByText('Payment by debt')).toBeVisible();

    await schedule.getByRole('combobox', { name: 'Schedule period' }).click();
    await page.getByRole('option', { name: 'December 2027 – August 2028' }).click();
    await expect.element(schedule.getByText('Final payment', { exact: true })).toBeInTheDocument();
    await expect
        .element(schedule.getByRole('status'))
        .toMatchTextContent('Showing payments 13–21 of 21');
    await expect.element(schedule.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');

    await schedule.getByRole('combobox', { name: 'Schedule period' }).click();
    await page.getByRole('option', { name: 'December 2026 – November 2027' }).click();
    await schedule.getByRole('button', { name: 'Jump to payoff' }).click();
    const finalPayment = schedule.getByRole('button', {
        name: 'Payment breakdown for August 2028',
    });
    await expect.element(finalPayment).toHaveFocus();
    await expect.element(schedule.getByRole('button', { name: 'Close schedule' })).toBeVisible();
    expect(document.documentElement.scrollWidth).toBe(320);
});
