import { it, expect } from 'vitest';
import { page } from 'vitest/browser';

import { setViewport } from '@/tests/helpers/browser';

import { mockPersonalDashboard } from '@/parts/dashboard/const/personal-data';

import { renderExpenses } from './utils/page';

it('keeps the category column and moves payer and split details into the receipt on narrow tables', async () => {
    const screen = await renderExpenses();
    const table = screen.getByRole('table', { name: 'Expenses' });
    const paidBy = table.getByRole('columnheader', { name: 'Paid by' });
    const shopping = table.getByRole('row', { name: /The weekly shop/ });
    const people = shopping.getByRole('figure', { name: 'Paid by Ana. Split with Alex, Leo' });

    await expect.element(paidBy).toBeVisible();
    await expect.element(people).toBeVisible();

    await setViewport(390, 844);

    await expect.element(paidBy).not.toBeInTheDocument();
    await expect.element(people).not.toBeInTheDocument();
    await expect.element(table.getByRole('columnheader', { name: 'Category' })).toBeVisible();
    await expect
        .element(shopping.getByRole('cell', { exact: true, name: 'Groceries' }))
        .toBeVisible();

    await shopping.getByRole('button', { name: 'View The weekly shop' }).click();

    const receipt = page.getByRole('dialog', { name: 'The weekly shop' });
    await expect.element(receipt.getByText('Ana', { exact: true }).first()).toBeVisible();
    await expect.element(receipt.getByText('Alex (you)', { exact: true })).toBeVisible();
    await expect.element(receipt.getByText('Leo', { exact: true })).toBeVisible();
    await expect.element(receipt.getByText('Groceries', { exact: true })).toBeVisible();
    await expect.element(receipt.getByRole('heading', { name: 'Split equally' })).toBeVisible();
});

it('shows one payer for a personal expense and leaves out the split in its receipt', async () => {
    const screen = await renderExpenses({ data: mockPersonalDashboard });
    const table = screen.getByRole('table', { name: 'Expenses' });
    const firstExpense = table.getByRole('row').nth(1);

    await expect
        .element(firstExpense.getByRole('figure', { exact: true, name: 'Paid by Alex' }))
        .toBeVisible();
    await firstExpense.getByRole('button', { name: /^View / }).click();

    const receipt = page.getByRole('dialog');
    await expect.element(receipt.getByText('Alex', { exact: true })).toBeVisible();
    await expect
        .element(receipt.getByRole('heading', { name: 'Split equally' }))
        .not.toBeInTheDocument();
});
