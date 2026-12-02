import { page, userEvent } from 'vitest/browser';
import { it, vi, expect, afterEach } from 'vitest';

import { setViewport } from '@/tests/helpers/browser';

import { renderDebts } from './utils/page';

afterEach(() => vi.useRealTimers());

it('edits the payoff plan in a dialog and carries the projection into the schedule', async () => {
    const screen = await renderDebts();

    await expect.element(screen.getByText('August 2028', { exact: true })).toBeVisible();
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

    await screen.getByRole('tab', { name: 'Payoff plan' }).click();
    await screen.getByRole('button', { name: 'Open payment board' }).click();
    await expect.element(screen.getByRole('tab', { name: 'Schedule' })).toHaveFocus();
    const schedule = screen.getByRole('region', { name: 'Payment board' });
    await schedule.getByRole('button', { name: 'Payment breakdown for December 2026' }).click();
    await expect.element(schedule.getByText('€85.90', { exact: true })).toBeVisible();
});

it('groups monthly payments by status and moves paid payments between lanes at 320px', async () => {
    vi.setSystemTime(new Date('2027-01-15T12:00:00Z'));
    await setViewport(320, 600);
    const screen = await renderDebts();
    const scheduleTab = screen.getByRole('tab', { name: 'Schedule' });
    await scheduleTab.click();
    const schedule = screen.getByRole('region', { name: 'Payment board' });
    const overdue = schedule.getByRole('region', { name: 'Overdue' });
    const due = schedule.getByRole('region', { name: 'Due', exact: true });
    const upcoming = schedule.getByRole('region', { name: 'Upcoming' });
    const paid = schedule.getByRole('region', { exact: true, name: 'Paid' });

    await expect.element(overdue.getByRole('heading', { name: 'December 2026' })).toBeVisible();
    await expect.element(due.getByRole('heading', { name: 'January 2027' })).toBeVisible();
    await expect.element(upcoming.getByRole('heading', { name: 'February 2027' })).toBeVisible();
    const details = overdue.getByRole('button', { name: 'Payment breakdown for December 2026' });
    await details.click();
    await expect.element(details).toHaveAttribute('aria-expanded', 'true');
    await expect.element(overdue.getByText('Payment by debt')).toBeVisible();

    await overdue.getByRole('button', { name: 'Mark paid for December 2026' }).click();
    await expect.element(overdue.getByText('No overdue payments')).toBeVisible();
    await expect.element(paid.getByRole('heading', { name: 'December 2026' })).toBeVisible();
    await expect
        .element(screen.getByRole('region', { name: 'Debt summary' }))
        .toMatchTextContent('Next unpaid payment€550January 2027');

    await screen.getByRole('tab', { name: 'Accounts' }).click();
    await scheduleTab.click();
    await paid.getByRole('button', { name: 'Mark unpaid for December 2026' }).click();
    await expect.element(overdue.getByRole('heading', { name: 'December 2026' })).toBeVisible();
    await upcoming.getByRole('button', { name: 'Show 3 more upcoming payments' }).click();
    await expect.element(upcoming.getByRole('heading', { name: 'May 2027' })).toBeVisible();
    expect(document.documentElement.scrollWidth).toBe(320);
});
