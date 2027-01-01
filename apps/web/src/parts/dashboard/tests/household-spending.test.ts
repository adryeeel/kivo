import { it, expect } from 'vitest';
import { page } from 'vitest/browser';

import { renderDashboard } from './utils/page';

it('plans recurring bills, records one payment, and carries the bill into the next month', async () => {
    const screen = await renderDashboard();
    const family = screen.getByRole('navigation', { name: 'Family dashboard' });
    await family.getByRole('link', { name: 'Expenses' }).click();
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
    await expect.element(screen.getByText('€1,078', { exact: true }).first()).toBeVisible();
    const billActions = bill.getByRole('button', { name: 'Actions for Building fees' });
    await billActions.click();
    await page.getByRole('menuitem', { name: 'Details' }).click();
    await expect
        .element(page.getByRole('dialog', { name: 'Building fees' }))
        .toMatchTextContent('Expected amount');
    await expect.element(page.getByRole('dialog')).toMatchTextContent('Utilities');
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
    await expect.element(billActions).toHaveFocus();
    await billActions.click();
    await page.getByRole('menuitem', { name: 'Details' }).click();
    await page
        .getByRole('dialog', { name: 'Building fees' })
        .getByRole('button', { name: 'Record payment' })
        .click();
    dialog = page.getByRole('dialog');
    await dialog.getByLabelText('Amount paid (EUR)').fill('60.01');
    await dialog.getByRole('combobox', { name: 'Who paid?' }).click();
    await page.getByRole('option', { name: 'Ana', exact: true }).click();
    await dialog.getByRole('button', { name: 'Save payment' }).click();
    await expect.element(bill).toMatchTextContent('Paid by Ana');
    await expect.element(screen.getByText('€1,072.01', { exact: true })).toBeVisible();
    await billActions.click();
    await expect
        .element(page.getByRole('menuitem', { name: 'Record payment' }))
        .not.toBeInTheDocument();
    await page.getByRole('menuitem', { name: 'Details' }).click();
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
    await family.getByRole('link', { name: 'Balances' }).click();
    const alex = screen.getByRole('listitem').filter({ hasText: 'Alex (you)' });
    await expect.element(alex).toMatchTextContent('€60');

    await family.getByRole('link', { name: 'Expenses' }).click();
    await row.getByRole('button', { name: 'View Emergency repair' }).click();
    dialog = page.getByRole('dialog');
    await dialog.getByRole('checkbox', { exact: true, name: 'Alex' }).click();
    await dialog.getByRole('checkbox', { name: 'Leo', exact: true }).click();
    await dialog.getByRole('button', { name: 'Confirm split' }).click();
    await expect.element(dialog).toMatchTextContent('Split equally');
    await dialog.getByRole('button', { name: 'Close' }).click();
    await family.getByRole('link', { name: 'Balances' }).click();
    await expect.element(alex).toMatchTextContent('€150');
});

it('edits and ends a paid bill prospectively while keeping its original receipt', async () => {
    const screen = await renderDashboard();
    const family = screen.getByRole('navigation', { name: 'Family dashboard' });
    await family.getByRole('link', { name: 'Expenses' }).click();

    const rent = screen.getByRole('listitem').filter({ hasText: 'Rent' });
    const rentActions = rent.getByRole('button', { name: 'Actions for Rent' });
    await rentActions.click();
    await page.getByRole('menuitem', { name: 'Edit' }).click();
    let dialog = page.getByRole('dialog', { name: 'Edit Rent' });
    await expect.element(dialog).toMatchTextContent('Changes apply from December 2026');
    await dialog.getByLabelText('Expected amount (EUR)').fill('950');
    await dialog.getByLabelText('Due day of the month').fill('4');
    await dialog.getByRole('button', { name: 'Save recurring bill' }).click();
    await expect.element(rentActions).toHaveFocus();

    await expect.element(rent).toMatchTextContent('€900');
    await rentActions.click();
    await page.getByRole('menuitem', { name: 'Details' }).click();
    await expect.element(page.getByRole('dialog')).toMatchTextContent('November rent');
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();

    const period = screen.getByRole('combobox', { name: 'Select month' });
    await period.click();
    await page.getByRole('option', { name: 'December 2026' }).click();
    await expect.element(rent).toMatchTextContent('Due 4 Dec');
    await expect.element(rent).toMatchTextContent('€950');
    await rentActions.click();
    await page.getByRole('menuitem', { name: 'Edit' }).click();
    dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { exact: true, name: 'End bill' }).click();
    await expect.element(dialog).toMatchTextContent('stop appearing from December 2026');
    await dialog.getByRole('button', { name: 'Confirm end bill' }).click();
    await expect.element(rent).not.toBeInTheDocument();
    await expect.element(screen.getByRole('button', { name: 'Add bill' })).toHaveFocus();

    await period.click();
    await page.getByRole('option', { name: 'November 2026' }).click();
    await expect.element(rent).toMatchTextContent('€900');
    await rentActions.click();
    await expect.element(page.getByRole('menuitem', { name: 'Details' })).toBeVisible();
    await expect.element(page.getByRole('menuitem', { name: 'Edit' })).not.toBeInTheDocument();
});

it('resolves a pending split directly from balances and returns focus to the new totals', async () => {
    const screen = await renderDashboard();
    const family = screen.getByRole('navigation', { name: 'Family dashboard' });
    await screen.getByRole('button', { exact: true, name: 'Add expense' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabelText('What was it for?').fill('Lamp repair');
    await dialog.getByLabelText('Amount (EUR)').fill('90');
    await dialog.getByLabelText('Decide the split later').click();
    await dialog.getByRole('button', { name: 'Add sample expense' }).click();

    await family.getByRole('link', { name: 'Balances' }).click();
    const alex = screen.getByRole('button', { name: /^Alex / });
    await expect.element(alex).toMatchTextContent('€60');
    await screen.getByRole('button', { name: /Lamp repair/ }).click();
    await screen.getByRole('button', { name: 'Confirm split' }).click();

    await expect.element(alex).toMatchTextContent('€120');
    await expect.element(screen.getByRole('heading', { name: 'Family balances' })).toHaveFocus();
    await expect.element(screen.getByText(/Waiting for a split/)).not.toBeInTheDocument();
    await expect.element(screen.getByText('From Ana and Leo')).toBeVisible();
});
