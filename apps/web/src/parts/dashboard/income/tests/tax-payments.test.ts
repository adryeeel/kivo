import { it, expect } from 'vitest';
import { page } from 'vitest/browser';

import { renderIncome } from './utils/page';
it('records partial and final SS payments once without subtracting salary withholding twice', async () => {
    const screen = await renderIncome();
    await screen.getByRole('button', { name: 'Record payment for SS contribution notice' }).click();
    let dialog = page.getByRole('dialog', { name: 'Record tax payment' });
    await dialog.getByLabelText('Amount paid (EUR)').fill('50');
    await dialog.getByRole('button', { name: 'Record sample payment' }).dblClick();
    await expect.element(screen.getByText('€344.58', { exact: true })).toBeVisible();
    await screen.getByRole('button', { name: 'Record payment for SS contribution notice' }).click();
    dialog = page.getByRole('dialog', { name: 'Record tax payment' });
    await dialog.getByLabelText('Amount paid (EUR)').fill('165');
    await dialog.getByRole('button', { name: 'Record sample payment' }).click();
    await expect
        .element(dialog.getByRole('alert'))
        .toMatchTextContent('must fit the outstanding balance');
    await dialog.getByLabelText('Amount paid (EUR)').fill('164.58');
    await dialog.getByRole('button', { name: 'Record sample payment' }).click();
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await expect
        .element(screen.getByRole('heading', { name: 'SS contribution notice' }))
        .toHaveFocus();
    await expect.element(screen.getByText('Paid', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('€2,830.50', { exact: true })).toBeVisible();
    await expect
        .element(screen.getByRole('button', { name: 'Record payment for SS contribution notice' }))
        .not.toBeInTheDocument();
});

it('adds a future IRS notice once and links it only to private income context', async () => {
    const screen = await renderIncome();
    await screen.getByRole('button', { name: 'Add tax notice' }).click();
    const dialog = page.getByRole('dialog', { name: 'Add a tax notice' });
    await dialog.getByRole('combobox', { name: 'Tax', exact: true }).click();
    await page.getByRole('option', { exact: true, name: 'IRS · Income tax' }).click();
    await dialog.getByLabelText('Notice description').fill('December IRS notice');
    await dialog.getByLabelText('Amount still due on notice (EUR)').fill('125');
    await dialog.getByLabelText('Due date').fill('2026-12-20');
    await dialog.getByRole('combobox', { name: 'Related income' }).click();
    await page.getByRole('option', { exact: true, name: 'Website project' }).click();
    await dialog.getByRole('button', { name: 'Save sample notice' }).dblClick();
    await expect
        .element(screen.getByRole('heading', { name: 'December IRS notice' }))
        .toBeVisible();
    await expect.element(screen.getByText('€519.58', { exact: true })).toBeVisible();
});
