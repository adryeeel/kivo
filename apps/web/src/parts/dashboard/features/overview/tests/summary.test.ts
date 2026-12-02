import { it, expect } from 'vitest';

import { mockDashboard } from '../../../const/mock-data';
import { mockPersonalDashboard } from '../../../const/personal-data';

import { renderOverview } from './utils/page';

it('keeps private expenses and family shares visible beneath their combined spending total', async () => {
    const screen = await renderOverview({ data: mockPersonalDashboard });
    const summary = screen.getByRole('region', { name: 'Monthly spending' });

    await expect.element(summary.getByText('€594.08', { exact: true })).toBeVisible();
    await expect.element(summary.getByText('Private spending', { exact: true })).toBeVisible();
    await expect.element(summary.getByText('€167.40', { exact: true })).toBeVisible();
    await expect.element(summary.getByText('Your family share', { exact: true })).toBeVisible();
    await expect.element(summary.getByText('€426.68', { exact: true })).toBeVisible();
});

it('shows the full overspend while keeping the budget progress within its range', async () => {
    const data = structuredClone(mockDashboard);
    delete data.recurringBills;
    data.months = [{ value: '2026-11', budgetMinor: 100000 }];
    const screen = await renderOverview({ data });
    const summary = screen.getByRole('region', { name: 'Monthly spending' });

    await expect.element(summary.getByText('Over budget', { exact: true })).toBeVisible();
    await expect.element(summary.getByText('€280', { exact: true })).toBeVisible();
    await expect.element(summary.getByText('5.5% lower compared with last month')).toBeVisible();
    await expect
        .element(summary.getByRole('progressbar'))
        .toHaveAttribute('aria-valuenow', '100000');
    await expect.element(summary.getByText('128% used')).toBeVisible();
});

it('does not present expenses as an overspend when no monthly budget exists', async () => {
    const data = structuredClone(mockDashboard);
    delete data.recurringBills;
    data.months = [];
    const screen = await renderOverview({ data });
    const summary = screen.getByRole('region', { name: 'Monthly spending' });

    await expect.element(summary.getByText('€1,280', { exact: true })).toBeVisible();
    await expect.element(summary.getByText('Not set', { exact: true })).toBeVisible();
    await expect.element(summary.getByRole('progressbar')).not.toBeInTheDocument();
    await expect.element(summary.getByText('Over budget', { exact: true })).not.toBeInTheDocument();
});

it('keeps one-off expenses outside the recurring bill plan', async () => {
    const screen = await renderOverview();
    const summary = screen.getByRole('region', { name: 'Monthly spending' });

    await expect.element(summary.getByText('€1,280', { exact: true })).toBeVisible();
    await expect.element(summary.getByText('€1,012', { exact: true })).toBeVisible();
    await expect.element(summary.getByText('€268', { exact: true })).toBeVisible();
    await expect.element(summary.getByText('Bills still due', { exact: true })).toBeVisible();
    await expect.element(summary.getByRole('progressbar')).not.toBeInTheDocument();
});

it('shows only household payment reminders in Family', async () => {
    const data = structuredClone(mockDashboard);
    data.expenses = data.expenses.filter(({ bill }) => bill?.id !== 'electricity');
    const screen = await renderOverview({ data });
    const notifications = screen.getByRole('region', { name: 'Notifications' });

    await expect.element(notifications.getByText('Overdue household bills')).toBeVisible();
    await expect.element(notifications.getByText('November 2026 · €90 still to pay')).toBeVisible();
    await expect.poll(() => notifications.getByRole('listitem').all().length).toBe(1);
});
