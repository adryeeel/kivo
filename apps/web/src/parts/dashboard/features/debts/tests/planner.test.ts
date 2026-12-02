import { page, userEvent } from 'vitest/browser';
import { it, vi, expect, afterEach } from 'vitest';

import { setViewport } from '@/tests/helpers/browser';

import { renderDebts } from './utils/page';

afterEach(() => vi.useRealTimers());

it('edits the payoff plan in a dialog and carries the projection into the schedule', async () => {
    const screen = await renderDebts();

    await expect.element(screen.getByText('August 2028', { exact: true }).first()).toBeVisible();
    await expect.element(screen.getByText('€832.45', { exact: true })).toBeVisible();
    const edit = screen.getByRole('button', { name: 'Edit payoff plan' });
    await edit.click();
    const planner = page.getByRole('dialog', { name: 'Build your payoff plan' });
    const budget = planner.getByLabelText('Monthly debt budget (EUR)');
    await budget.fill('800');
    await expect.element(screen.getByText('14 monthly payments')).toBeVisible();
    await expect.element(screen.getByText('€526.80', { exact: true })).toBeVisible();

    await budget.fill('100');
    await expect.element(planner.getByRole('alert')).toMatchTextContent('below the €365');
    await expect.element(screen.getByText('Review your plan')).toBeVisible();

    await planner.getByRole('button', { name: 'Plan by payoff date' }).click();
    await planner.getByRole('combobox', { name: 'Target payoff term' }).click();
    await page.getByRole('option', { exact: true, name: 'Debt-free within 12 months' }).click();
    await planner.getByRole('button', { name: 'Use this monthly amount' }).click();
    await expect.element(budget).toHaveValue('893.80');
    await expect.element(screen.getByText('12 monthly payments')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(planner).not.toBeInTheDocument();
    await expect.element(edit).toHaveFocus();

    const schedule = screen.getByRole('region', { name: 'Payment accrual' });
    await schedule.getByRole('button', { name: 'Payment breakdown for December 2026' }).click();
    await expect.element(schedule.getByText('Payment by debt')).toBeVisible();
    await expect.element(schedule.getByRole('cell', { exact: true, name: '€85.90' })).toBeVisible();
});

it('filters payment rows and confirms the month is settled only when past and current rows are paid', async () => {
    vi.setSystemTime(new Date('2027-01-15T12:00:00Z'));
    await setViewport(320, 600);
    const screen = await renderDebts();
    const schedule = screen.getByRole('region', { name: 'Payment accrual' });
    const table = schedule.getByRole('table', { name: 'Monthly payment accrual' });
    const settled = schedule.getByText('All settled for the month');
    const status = schedule.getByRole('combobox', { name: 'Filter by status' });
    const year = schedule.getByRole('combobox', { name: 'Filter by year' });
    const paymentDetails = (month: string) =>
        table.getByRole('button', { name: `Payment breakdown for ${month}` });

    await expect.element(table.getByRole('row', { name: /Dec 2026 Overdue/ })).toBeVisible();
    await expect.element(table.getByRole('row', { name: /Jan 2027 Due/ })).toBeVisible();
    await expect.element(table.getByRole('row', { name: /Feb 2027 Upcoming/ })).toBeVisible();

    await paymentDetails('January 2027').click();
    await table.getByRole('button', { name: 'Mark paid for January 2027' }).click();
    await expect.element(settled).not.toBeInTheDocument();

    await status.click();
    await page.getByRole('option', { exact: true, name: 'Overdue' }).click();
    await expect.element(paymentDetails('January 2027')).not.toBeInTheDocument();
    await paymentDetails('December 2026').click();
    const details = table.getByRole('row').filter({ hasText: 'Payment by debt' });
    await expect.element(details.getByText('€85.90', { exact: true })).toBeVisible();
    await table.getByRole('button', { name: 'Mark paid for December 2026' }).click();
    await expect.element(settled).toBeVisible();
    await expect.element(table.getByText('No payments match these filters.')).toBeVisible();

    await status.click();
    await page.getByRole('option', { exact: true, name: 'Paid' }).click();
    await year.click();
    await page.getByRole('option', { exact: true, name: '2027' }).click();
    await expect.element(paymentDetails('December 2026')).not.toBeInTheDocument();
    await paymentDetails('January 2027').click();
    await table.getByRole('button', { name: 'Mark unpaid for January 2027' }).click();
    await expect.element(settled).not.toBeInTheDocument();

    await status.click();
    await page.getByRole('option', { name: 'All statuses' }).click();
    await schedule.getByRole('button', { exact: true, name: 'Next' }).click();
    await expect.element(paymentDetails('July 2027')).toBeVisible();
    await expect.element(screen.getByRole('heading', { name: 'Your debts' })).toBeVisible();
    await expect.element(screen.getByRole('heading', { name: 'Your path to zero' })).toBeVisible();
    expect(document.documentElement.scrollWidth).toBe(320);
});
