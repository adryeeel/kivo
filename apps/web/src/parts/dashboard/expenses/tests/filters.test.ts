import { it, expect } from 'vitest';
import { page } from 'vitest/browser';

import { renderExpenses } from './utils/page';

it('combines category and search filters and clears an empty result', async () => {
    const screen = await renderExpenses();

    await screen.getByRole('combobox', { name: 'Filter by category' }).click();
    await page.getByRole('option', { exact: true, name: 'Groceries' }).click();

    await expect.element(screen.getByRole('button', { name: /The weekly shop/ })).toBeVisible();
    await expect
        .element(screen.getByRole('button', { name: /November rent/ }))
        .not.toBeInTheDocument();

    await screen.getByRole('textbox', { name: 'Search expenses' }).fill('no matching expense');
    await expect.element(screen.getByText('No expenses found')).toBeVisible();
    await screen.getByRole('button', { name: 'Clear filters' }).click();

    await expect.element(screen.getByRole('textbox', { name: 'Search expenses' })).toHaveValue('');
    await expect.element(screen.getByRole('button', { name: /November rent/ })).toBeVisible();
});

it('limits the recent-expenses block to four rows', async () => {
    const screen = await renderExpenses({ expanded: false });

    await expect.element(screen.getByRole('heading', { name: 'Recent expenses' })).toBeVisible();
    expect(
        screen
            .getByRole('table', { name: 'Recent expenses' })
            .getByRole('button', { name: /^View / })
            .elements(),
    ).toHaveLength(4);
    await expect
        .element(screen.getByRole('textbox', { name: 'Search expenses' }))
        .not.toBeInTheDocument();
});

it('sorts matching expenses and updates the total after filtering', async () => {
    const screen = await renderExpenses();
    await screen.getByRole('combobox', { name: 'Sort expenses' }).click();
    await page.getByRole('option', { name: 'Highest amount' }).click();

    const rows = screen.getByRole('table', { name: 'Expenses' }).getByRole('button');
    await expect.element(rows.first()).toHaveAccessibleName('View November rent');

    await screen.getByRole('combobox', { name: 'Filter by category' }).click();
    await page.getByRole('option', { name: 'Groceries' }).click();
    await expect.element(screen.getByText(/€154 total/)).toBeVisible();

    await screen.getByRole('combobox', { name: 'Sort expenses' }).click();
    await page.getByRole('option', { name: 'Lowest amount' }).click();
    await expect.element(rows.first()).toHaveAccessibleName('View Groceries for the weekend');
});
