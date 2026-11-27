import { it, expect } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { setViewport, enlargeText } from '@/tests/helpers/browser';

import { renderDashboard } from './utils/page';

it('records salary and self-employed income privately without creating duplicate tax bills', async () => {
    const screen = await renderDashboard();
    await screen.getByRole('combobox', { name: 'Select workspace' }).click();
    await page.getByRole('option', { exact: true, name: 'Personal' }).click();
    await screen.getByRole('button', { name: 'View income & taxes' }).click();
    await expect.element(screen.getByText('€2,830.50', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('€394.58', { exact: true })).toBeVisible();
    await screen.getByRole('button', { exact: true, name: 'Add income' }).click();
    const dialog = page.getByRole('dialog', { name: 'Add private income' });
    await dialog.getByRole('combobox', { name: 'Income type' }).click();
    await page.getByRole('option', { exact: true, name: 'Self-employed' }).click();
    await expect.element(dialog.getByLabelText('SS withheld (EUR)')).not.toBeInTheDocument();
    await dialog.getByLabelText('Description').fill('Private consulting receipt');
    await dialog.getByLabelText('Gross income (EUR)').fill('1000');
    await dialog.getByLabelText('IRS withheld (EUR)').fill('100');
    await dialog.getByRole('button', { name: 'Save sample income' }).dblClick();
    await expect
        .element(screen.getByRole('heading', { name: 'Private consulting receipt' }))
        .toBeVisible();
    await expect.element(screen.getByText('€3,730.50', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('€394.58', { exact: true })).toBeVisible();
    await screen.getByRole('button', { name: 'Update November salary' }).click();
    const salary = page.getByRole('dialog', { name: 'Update private income' });
    await expect.element(salary.getByLabelText('SS withheld (EUR)')).toHaveValue('286.00');
    await salary.getByLabelText('Gross income (EUR)').fill('100');
    await salary.getByRole('button', { name: 'Save sample income' }).click();
    await expect
        .element(salary.getByRole('alert'))
        .toMatchTextContent('cannot exceed gross income');
});

it('records partial and final SS payments once without subtracting salary withholding twice', async () => {
    const screen = await renderDashboard();
    await screen.getByRole('combobox', { name: 'Select workspace' }).click();
    await page.getByRole('option', { exact: true, name: 'Personal' }).click();
    await screen.getByRole('button', { name: 'View income & taxes' }).click();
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

it('shares an agreed contribution while keeping earnings and taxes out of Family', async () => {
    const screen = await renderDashboard();
    await screen.getByRole('combobox', { name: 'Select workspace' }).click();
    await page.getByRole('option', { exact: true, name: 'Personal' }).click();
    await screen.getByRole('button', { name: 'View income & taxes' }).click();
    await screen.getByRole('button', { name: 'Change your contribution' }).click();
    const dialog = page.getByRole('dialog', { name: 'Your household contribution' });
    await dialog.getByLabelText('Your agreed contribution (EUR)').fill('750');
    await dialog.getByRole('button', { name: 'Share sample contribution' }).click();
    await screen.getByRole('combobox', { name: 'Select workspace' }).click();
    await page.getByRole('option', { exact: true, name: 'Family' }).click();
    await expect.element(screen.getByText('€750', { exact: true }).last()).toBeVisible();
    await expect.element(screen.getByText('€1,280', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('€60', { exact: true }).first()).toBeVisible();
    await expect
        .element(
            screen
                .getByRole('navigation', { name: 'Family dashboard' })
                .getByRole('button', { name: 'Income & taxes' }),
        )
        .not.toBeInTheDocument();
    for (const text of [
        'November salary',
        'Website project',
        'SS contribution notice',
        '€2,830.50',
    ])
        await expect.element(screen.getByText(text, { exact: true })).not.toBeInTheDocument();
    await screen.getByRole('button', { name: /The weekly shop/ }).click();
    await expect.element(page.getByRole('dialog')).toMatchTextContent('Split equally');
});

it('adds a future IRS notice once and links it only to private income context', async () => {
    const screen = await renderDashboard();
    await screen.getByRole('combobox', { name: 'Select workspace' }).click();
    await page.getByRole('option', { exact: true, name: 'Personal' }).click();
    await screen.getByRole('button', { name: 'View income & taxes' }).click();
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

it('supports income and contribution dialogs at 320px with enlarged text and keeps the dock', async () => {
    await setViewport(320, 844);
    enlargeText();
    const screen = await renderDashboard();
    await screen.getByRole('banner').getByRole('button', { name: 'Open sidebar' }).click();
    const sidebar = page.getByRole('dialog', { name: 'Dashboard navigation' });
    await sidebar.getByRole('combobox', { name: 'Select workspace' }).click();
    await page.getByRole('option', { exact: true, name: 'Personal' }).click();
    await sidebar.getByRole('button', { name: 'Income & taxes' }).click();
    expect(document.documentElement.scrollWidth).toBe(320);
    await expect
        .element(screen.getByRole('navigation', { name: 'Mobile dashboard' }))
        .toBeVisible();
    await screen.getByRole('button', { exact: true, name: 'Add income' }).click();
    const dialog = page.getByRole('dialog', { name: 'Add private income' });
    expect(dialog.element().scrollWidth).toBeLessThanOrEqual(dialog.element().clientWidth);
    expect(
        getComputedStyle(document.querySelector('[data-slot="dialog-overlay"]')!).backdropFilter,
    ).toMatch(/blur\([1-9]/);
});

it('discards canceled income drafts and starts later edits from the saved type and deductions', async () => {
    const screen = await renderDashboard();
    await screen.getByRole('combobox', { name: 'Select workspace' }).click();
    await page.getByRole('option', { exact: true, name: 'Personal' }).click();
    await screen.getByRole('button', { name: 'View income & taxes' }).click();
    const update = screen.getByRole('button', { name: 'Update November salary' });
    const dialog = page.getByRole('dialog', { name: 'Update private income' });
    await update.click();
    await dialog.getByRole('combobox', { name: 'Income type' }).click();
    await page.getByRole('option', { exact: true, name: 'Self-employed' }).click();
    await userEvent.keyboard('{Escape}');
    await expect.element(dialog).not.toBeInTheDocument();
    await expect.element(update).toHaveFocus();

    await update.click();
    await expect
        .element(dialog.getByRole('combobox', { name: 'Income type' }))
        .toMatchTextContent('Salary');
    await expect.element(dialog.getByLabelText('SS withheld (EUR)')).toHaveValue('286.00');
    await dialog.getByRole('button', { name: 'Save sample income' }).click();
    await expect.element(screen.getByText('€2,830.50', { exact: true })).toBeVisible();

    await update.click();
    await dialog.getByRole('combobox', { name: 'Income type' }).click();
    await page.getByRole('option', { exact: true, name: 'Self-employed' }).click();
    await dialog.getByRole('button', { name: 'Save sample income' }).click();
    await expect.element(screen.getByText('€3,116.50', { exact: true })).toBeVisible();
    await update.click();
    await expect
        .element(dialog.getByRole('combobox', { name: 'Income type' }))
        .toMatchTextContent('Self-employed');
    await expect.element(dialog.getByLabelText('SS withheld (EUR)')).not.toBeInTheDocument();
});
