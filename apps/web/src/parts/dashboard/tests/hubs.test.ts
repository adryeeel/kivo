import { it, expect } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { setViewport, enlargeText } from '@/tests/helpers/browser';

import { renderDashboard } from './utils/page';

it('separates personal spending from family expenses and counts only your family share', async () => {
    const screen = await renderDashboard();

    const family = screen.getByRole('navigation', { name: 'Family dashboard' });
    expect(
        family
            .getByRole('button')
            .elements()
            .map((button) => button.textContent?.trim()),
    ).toEqual(['Overview', 'Expenses', 'Balances', 'Goals', 'Insights']);
    await screen.getByRole('button', { name: /^Switch space:/ }).click();
    await page.getByRole('menuitemradio', { exact: true, name: 'Personal' }).click();
    await expect
        .element(screen.getByRole('button', { name: 'Switch space: Personal' }))
        .toHaveFocus();

    await expect
        .element(screen.getByRole('navigation', { name: 'Family dashboard' }))
        .not.toBeInTheDocument();
    await expect
        .element(screen.getByRole('heading', { level: 1, name: 'Personal overview' }))
        .toBeVisible();
    await expect.element(screen.getByText('€167.40', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('€594.08', { exact: true })).toBeVisible();
    await expect
        .element(screen.getByRole('heading', { name: 'Family balances' }))
        .not.toBeInTheDocument();
    await expect
        .element(screen.getByRole('heading', { name: 'Shared goals' }))
        .not.toBeInTheDocument();
    await expect
        .element(screen.getByRole('button', { name: /The weekly shop/ }))
        .not.toBeInTheDocument();

    const personal = screen.getByRole('navigation', { name: 'Personal dashboard' });
    expect(
        personal
            .getByRole('button')
            .elements()
            .map((button) => button.textContent?.trim()),
    ).toEqual(['Overview', 'Expenses', 'Savings', 'Income & taxes', 'Debts', 'Insights']);
    await screen.getByRole('button', { exact: true, name: 'View budget' }).click();
    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' });
    await expect.element(breadcrumb.getByText('Personal')).toBeVisible();
    await expect
        .element(breadcrumb.getByRole('listitem').last())
        .toHaveAttribute('aria-current', 'page');
    await expect.element(breadcrumb.getByText('Expenses')).toBeVisible();

    await expect.element(screen.getByText('€594.08 spent', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('€309.34', { exact: true })).toBeVisible();
    await expect.element(screen.getByRole('heading', { name: 'Personal expenses' })).toBeVisible();
    const monthPicker = screen.getByRole('combobox', { name: 'Select month' });
    monthPicker.element().focus();
    await userEvent.keyboard('{Enter}');
    await expect.element(monthPicker).toHaveAttribute('aria-expanded', 'true');
    await page.getByRole('option', { name: 'October 2026' }).click();
    await expect
        .element(screen.getByRole('button', { name: /A new pair of trainers/ }))
        .toBeVisible();
    await expect
        .element(screen.getByRole('button', { name: /New headphones/ }))
        .not.toBeInTheDocument();
});

it('adds a personal expense without a family payer or split and preserves it across hub switches', async () => {
    const screen = await renderDashboard();
    const personal = screen.getByRole('navigation', { name: 'Personal dashboard' });
    const family = screen.getByRole('navigation', { name: 'Family dashboard' });

    await screen.getByRole('button', { name: /^Switch space:/ }).click();
    await page.getByRole('menuitemradio', { exact: true, name: 'Personal' }).click();
    await personal.getByRole('button', { exact: true, name: 'Expenses' }).click();
    await screen.getByRole('button', { exact: true, name: 'Add expense' }).click();
    const dialog = page.getByRole('dialog');

    await expect
        .element(dialog.getByRole('heading', { name: 'Add a personal expense' }))
        .toBeVisible();
    await expect
        .element(dialog.getByRole('combobox', { name: 'Who paid?' }))
        .not.toBeInTheDocument();
    await expect.element(dialog.getByText('Split equally with everyone')).not.toBeInTheDocument();

    await dialog.getByLabelText('What was it for?').fill('A private lunch');
    await dialog.getByLabelText('Amount (EUR)').fill('12.34');
    await dialog.getByRole('button', { name: 'Add sample expense' }).click();

    await expect.element(screen.getByRole('button', { name: /A private lunch/ })).toBeVisible();

    await screen.getByRole('button', { name: /^Switch space:/ }).click();
    await page.getByRole('menuitemradio', { exact: true, name: 'Family' }).click();
    await family.getByRole('button', { exact: true, name: 'Expenses' }).click();

    await expect
        .element(screen.getByRole('button', { name: /A private lunch/ }))
        .not.toBeInTheDocument();
    await expect.element(screen.getByRole('button', { name: /The weekly shop/ })).toBeVisible();

    await family.getByRole('button', { exact: true, name: 'Overview' }).click();

    await expect
        .element(
            screen
                .getByRole('region', { name: 'Monthly spending' })
                .getByText('€1,280', { exact: true }),
        )
        .toBeVisible();

    await screen.getByRole('button', { name: /^Switch space:/ }).click();
    await page.getByRole('menuitemradio', { exact: true, name: 'Personal' }).click();
    await personal.getByRole('button', { exact: true, name: 'Expenses' }).click();

    await expect.element(screen.getByRole('button', { name: /A private lunch/ })).toBeVisible();
    await screen.getByRole('button', { name: /A private lunch/ }).click();

    await expect.element(page.getByRole('dialog')).toMatchTextContent('Personal expense details');
    await expect.element(page.getByRole('dialog')).not.toMatchTextContent('Split equally');
});

it('offers separate workspaces and personal navigation on mobile with enlarged text', async () => {
    await setViewport(320, 844);
    enlargeText();
    const screen = await renderDashboard();

    await screen.getByRole('banner').getByRole('button', { name: 'Open sidebar' }).click();
    const sidebar = page.getByRole('dialog', { name: 'Sidebar' });
    const title = sidebar
        .getByRole('link', { name: 'Kivo home' })
        .elements()[0]
        .getBoundingClientRect();
    const close = sidebar
        .getByRole('button', { exact: true, name: 'Close' })
        .elements()[0]
        .getBoundingClientRect();

    expect(title.right <= close.left || title.bottom <= close.top).toBe(true);
    await sidebar.getByRole('button', { name: /^Switch space:/ }).click();
    await page.getByRole('menuitemradio', { exact: true, name: 'Personal' }).click();
    await expect.element(sidebar).not.toBeInTheDocument();
    await screen.getByRole('button', { name: 'Open sidebar' }).click();
    await expect
        .element(sidebar.getByRole('button', { exact: true, name: 'Balances' }))
        .not.toBeInTheDocument();
    await expect
        .element(sidebar.getByRole('button', { exact: true, name: 'Goals' }))
        .not.toBeInTheDocument();
    await sidebar.getByRole('button', { exact: true, name: 'Overview' }).click();

    await expect.element(sidebar).not.toBeInTheDocument();
    await expect
        .element(screen.getByRole('heading', { level: 1, name: 'Personal overview' }))
        .toBeVisible();
    expect(document.documentElement.scrollWidth).toBe(320);

    const navigation = screen.getByRole('navigation', { name: 'Mobile dashboard' });

    await expect
        .element(navigation.getByRole('button', { exact: true, name: 'Savings' }))
        .toBeVisible();
    await expect
        .element(navigation.getByRole('button', { exact: true, name: 'Goals' }))
        .not.toBeInTheDocument();
    await navigation.getByRole('button', { exact: true, name: 'Savings' }).click();
    await expect.element(screen.getByRole('heading', { level: 1, name: 'Savings' })).toBeVisible();
    await expect.element(screen.getByRole('heading', { name: 'Emergency fund' })).toBeVisible();
    expect(document.documentElement.scrollWidth).toBe(320);
    await navigation.getByRole('button', { exact: true, name: 'Expenses' }).click();

    await expect.element(screen.getByRole('heading', { name: 'Personal expenses' })).toBeVisible();
    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' });
    await expect.element(breadcrumb.getByText('Personal')).toBeVisible();
    await expect.element(breadcrumb.getByText('Expenses')).toBeVisible();
    expect(document.documentElement.scrollWidth).toBe(320);
});

it('opens all family destinations from the mobile sidebar and restores focus on dismissal', async () => {
    await setViewport(390, 844);
    const screen = await renderDashboard();
    const dock = screen.getByRole('navigation', { name: 'Mobile dashboard' });
    const trigger = screen.getByRole('banner').getByRole('button', { name: 'Open sidebar' });
    await expect
        .element(dock.getByRole('button', { name: 'Open sidebar' }))
        .not.toBeInTheDocument();
    await expect.element(dock.getByRole('button', { name: 'Insights' })).toBeVisible();

    await trigger.click();
    const sidebar = page.getByRole('dialog', { name: 'Sidebar' });

    await expect
        .element(sidebar.getByRole('button', { exact: true, name: 'Balances' }))
        .toBeVisible();
    await expect
        .element(sidebar.getByRole('button', { exact: true, name: 'Expenses' }))
        .toBeVisible();
    await expect.element(sidebar.getByRole('button', { name: 'Help & preview' })).toBeVisible();
    await sidebar.getByRole('button', { exact: true, name: 'Balances' }).click();

    await expect.element(sidebar).not.toBeInTheDocument();
    await expect.element(screen.getByRole('heading', { level: 1, name: 'Balances' })).toBeVisible();
    await expect.element(dock).toBeVisible();
    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' });
    await expect.element(breadcrumb.getByText('Family')).toBeVisible();
    await expect.element(breadcrumb.getByText('Balances')).toBeVisible();
    await dock.getByRole('button', { exact: true, name: 'Expenses' }).click();
    await expect.element(breadcrumb.getByText('Expenses')).toBeVisible();
    await trigger.click();
    await userEvent.keyboard('{Escape}');
    await expect.element(sidebar).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
});
