import { it, expect } from 'vitest';
import { page } from 'vitest/browser';

import { renderDashboard } from './utils/page';

it('plans recurring bills, records one payment, and carries the bill into the next month', async () => {
    const screen = await renderDashboard();
    const family = screen.getByRole('navigation', { name: 'Family dashboard' });
    await family.getByRole('button', { name: 'Expenses' }).click();
    await expect.element(screen.getByRole('heading', { name: 'Monthly summary' })).toBeVisible();
    await expect.element(screen.getByRole('heading', { name: 'Home contributions' })).toBeVisible();
    await expect.element(screen.getByText('Recurring bill plan')).toBeVisible();

    await screen.getByRole('button', { name: 'Add bill' }).click();
    let dialog = page.getByRole('dialog');
    await dialog.getByLabelText('Bill name').fill('Building fees');
    await dialog.getByLabelText('Expected amount (EUR)').fill('60');
    await dialog.getByLabelText('Due day of the month').fill('31');
    await dialog.getByRole('combobox', { name: 'Category' }).click();
    await page.getByRole('option', { name: 'Utilities' }).click();
    await dialog.getByRole('button', { name: 'Save recurring bill' }).click();

    const bill = screen.getByRole('listitem').filter({ hasText: 'Building fees' });
    await expect.element(bill).toMatchTextContent('Due 30 Nov');
    await expect.element(screen.getByText('€1,078', { exact: true })).toBeVisible();
    await bill.getByRole('button', { name: 'Record payment for Building fees' }).click();
    dialog = page.getByRole('dialog');
    await dialog.getByLabelText('Amount paid (EUR)').fill('60.01');
    await dialog.getByRole('combobox', { name: 'Who paid?' }).click();
    await page.getByRole('option', { name: 'Ana', exact: true }).click();
    await dialog.getByRole('button', { name: 'Save payment' }).click();
    await expect.element(bill).toMatchTextContent('Paid by Ana');
    await expect.element(screen.getByText('€1,072.01', { exact: true })).toBeVisible();
    await expect
        .element(bill.getByRole('button', { name: /Record payment/ }))
        .not.toBeInTheDocument();
    await bill.getByRole('button', { name: 'View Building fees payment' }).click();
    await expect.element(page.getByRole('dialog')).toMatchTextContent('€20.01');
    await expect.element(page.getByRole('dialog')).toMatchTextContent('Split equally');
    await expect.element(page.getByRole('dialog')).toMatchTextContent('Utilities');
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();

    await screen.getByRole('combobox', { name: 'Select month' }).click();
    await page.getByRole('option', { name: 'December 2026' }).click();
    await expect.element(bill).toMatchTextContent('Due 31 Dec');
    await expect.element(bill).toMatchTextContent('Upcoming');
});

it('counts a one-off expense before splitting it and updates balances after confirmation', async () => {
    const screen = await renderDashboard();
    const family = screen.getByRole('navigation', { name: 'Family dashboard' });
    await screen.getByRole('button', { exact: true, name: 'Add expense' }).click();
    let dialog = page.getByRole('dialog');
    await dialog.getByLabelText('What was it for?').fill('Emergency repair');
    await dialog.getByLabelText('Amount (EUR)').fill('90');
    await dialog.getByLabelText('Decide the split later').click();
    await dialog.getByRole('button', { name: 'Add sample expense' }).click();

    const row = screen.getByRole('row').filter({ hasText: 'Emergency repair' });
    await expect.element(row).toMatchTextContent('Split pending');
    await expect.element(screen.getByText('€358', { exact: true })).toBeVisible();
    await family.getByRole('button', { name: 'Balances' }).click();
    const alex = screen.getByRole('listitem').filter({ hasText: 'Alex (you)' });
    await expect.element(alex).toMatchTextContent('€60');

    await family.getByRole('button', { name: 'Expenses' }).click();
    await row.getByRole('button', { name: 'View Emergency repair' }).click();
    dialog = page.getByRole('dialog');
    await dialog.getByRole('checkbox', { exact: true, name: 'Alex' }).click();
    await dialog.getByRole('checkbox', { name: 'Leo', exact: true }).click();
    await dialog.getByRole('button', { name: 'Confirm split' }).click();
    await expect.element(dialog).toMatchTextContent('Split equally');
    await dialog.getByRole('button', { name: 'Close' }).click();
    await family.getByRole('button', { name: 'Balances' }).click();
    await expect.element(alex).toMatchTextContent('€150');
});

it('edits and ends a paid bill prospectively while keeping its original receipt', async () => {
    const screen = await renderDashboard();
    const family = screen.getByRole('navigation', { name: 'Family dashboard' });
    await family.getByRole('button', { name: 'Expenses' }).click();

    const rent = screen.getByRole('listitem').filter({ hasText: 'Rent' });
    await rent.getByRole('button', { exact: true, name: 'Edit Rent' }).click();
    let dialog = page.getByRole('dialog', { name: 'Edit Rent' });
    await expect.element(dialog).toMatchTextContent('Changes apply from December 2026');
    await dialog.getByLabelText('Expected amount (EUR)').fill('950');
    await dialog.getByLabelText('Due day of the month').fill('4');
    await dialog.getByRole('button', { name: 'Save recurring bill' }).click();
    await expect.element(rent.getByRole('button', { name: 'Edit Rent' })).toHaveFocus();

    await expect.element(rent).toMatchTextContent('€900');
    await rent.getByRole('button', { name: 'View Rent payment' }).click();
    await expect.element(page.getByRole('dialog')).toMatchTextContent('November rent');
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();

    const period = screen.getByRole('combobox', { name: 'Select month' });
    await period.click();
    await page.getByRole('option', { name: 'December 2026' }).click();
    await expect.element(rent).toMatchTextContent('Due 4 Dec');
    await expect.element(rent).toMatchTextContent('€950');
    await rent.getByRole('button', { exact: true, name: 'Edit Rent' }).click();
    dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { exact: true, name: 'End bill' }).click();
    await expect.element(dialog).toMatchTextContent('stop appearing from December 2026');
    await dialog.getByRole('button', { name: 'Confirm end bill' }).click();
    await expect.element(rent).not.toBeInTheDocument();
    await expect.element(screen.getByRole('button', { name: 'Add bill' })).toHaveFocus();

    await period.click();
    await page.getByRole('option', { name: 'November 2026' }).click();
    await expect.element(rent).toMatchTextContent('€900');
    await expect.element(rent.getByRole('button', { name: 'View Rent payment' })).toBeVisible();
});
