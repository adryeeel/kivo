import { it, vi, expect } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { setViewport } from '@/tests/helpers/browser';

import { mockDashboard } from '@/parts/dashboard/const/mock-data';
import { getDashboardNotifications } from '@/parts/dashboard/helpers/dashboard-notifications';

import { renderDashboard } from './utils/page';

it.for([320, 1440])(
    'opens the notification bell at %s px and keeps messages scoped to the space',
    async (width) => {
        vi.setSystemTime(new Date('2026-12-15T12:00:00Z'));
        try {
            await setViewport(width, 900);
            const screen = await renderDashboard();
            const header = screen.getByRole('banner');
            const familyBell = header.getByRole('button', { exact: true, name: 'Notifications' });
            await familyBell.click();
            const messages = page.getByRole('dialog', { name: 'Notifications' });
            await expect.element(messages.getByText('You’re all caught up.')).toBeVisible();
            await userEvent.keyboard('{Escape}');
            await expect.element(familyBell).toHaveFocus();

            if (width === 320) await header.getByRole('button', { name: 'Open sidebar' }).click();
            await page.getByRole('button', { name: 'Switch space: Family' }).click();
            await page.getByRole('menuitemradio', { exact: true, name: 'Personal' }).click();
            const sidebar = page.getByRole('dialog', { name: 'Sidebar' });
            const switcher = screen.getByRole('button', { name: 'Switch space: Personal' });
            await expect
                .poll(() =>
                    width === 320
                        ? sidebar.elements().length === 0
                        : switcher.elements()[0] === document.activeElement,
                )
                .toBe(true);

            const personalBell = header.getByRole('button', { name: 'Notifications, 2 pending' });
            await personalBell.click();
            await expect.element(messages.getByText('Overdue tax notices')).toBeVisible();
            await expect.element(messages.getByText('Debt payment due')).toBeVisible();
            await messages.getByRole('button', { name: /Review debt payments/ }).click();
            await expect.element(messages).not.toBeInTheDocument();

            const breakdown = screen.getByRole('button', {
                name: 'Payment breakdown for December 2026',
            });
            await expect.element(breakdown).toHaveFocus();
            await breakdown.click();
            await personalBell.click();
            await messages.getByRole('button', { name: /Review debt payments/ }).click();
            await expect.element(breakdown).toHaveAttribute('aria-expanded', 'true');
            await expect.element(breakdown).toHaveFocus();
            const table = screen.getByRole('table', { name: 'Monthly payment accrual' });
            for (const payment of table.getByRole('checkbox').all()) await payment.click();

            await header.getByRole('button', { name: 'Notifications, 1 pending' }).click();
            await expect.element(messages.getByText('Debt payment due')).not.toBeInTheDocument();
            await messages.getByRole('button', { name: /Review tax notices/ }).click();
            await expect.element(messages).not.toBeInTheDocument();
            await expect
                .element(
                    screen.getByRole('heading', { exact: true, name: 'SS contribution notice' }),
                )
                .toHaveFocus();
        } finally {
            vi.useRealTimers();
        }
    },
);

it('includes the outstanding household bill amount for the selected month', () => {
    const data = structuredClone(mockDashboard);
    data.expenses = data.expenses.filter(({ bill }) => bill?.id !== 'electricity');
    const navigate = vi.fn<(view: string) => void>();
    const [item, ...otherItems] = getDashboardNotifications({
        data,
        navigate,
        month: '2026-11',
        reviewPayment: () => {},
    });

    expect(otherItems).toEqual([]);
    expect(item.title).toBe('Overdue household bills');
    expect(item.detail).toBe('November 2026 · €90 still to pay');
    item.onReview();
    expect(navigate).toHaveBeenCalledWith('expenses');
});
