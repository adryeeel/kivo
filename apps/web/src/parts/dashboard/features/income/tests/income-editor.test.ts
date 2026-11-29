import { it, expect } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { renderIncome } from './utils/page';
it('records salary and self-employed income privately without creating duplicate tax bills', async () => {
    const screen = await renderIncome();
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

it('discards canceled income drafts and starts later edits from the saved type and deductions', async () => {
    const screen = await renderIncome();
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
