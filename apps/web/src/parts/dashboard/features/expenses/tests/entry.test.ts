import { it, vi, expect } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import type { Expense } from '@/parts/dashboard/helpers/finance';

import { renderExpenses } from './utils/page';

it('saves a shared expense once with cent-exact shares', async () => {
    const onSave = vi.fn<(expense: Expense) => void>();
    const screen = await renderExpenses({ onSave });

    await screen.getByRole('button', { exact: true, name: 'Add expense' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabelText('What was it for?').fill('Coffee for everyone');
    await dialog.getByLabelText('Amount (EUR)').fill('10.00');

    await expect.element(dialog.getByText('€3.34', { exact: true })).toBeVisible();
    expect(dialog.getByText('€3.33', { exact: true }).elements()).toHaveLength(2);
    await dialog.getByRole('button', { name: 'Add sample expense' }).dblClick();

    expect(onSave).toHaveBeenCalledOnce();
    expect(onSave.mock.calls[0][0]).toMatchObject({
        amountMinor: 1000,
        description: 'Coffee for everyone',
        shares: [
            { memberId: 'alex', amountMinor: 334 },
            { memberId: 'ana', amountMinor: 333 },
            { memberId: 'leo', amountMinor: 333 },
        ],
    });
});

it('rejects an out-of-range amount and discards a canceled draft', async () => {
    const onSave = vi.fn<(expense: Expense) => void>();
    const screen = await renderExpenses({ onSave });
    const trigger = screen.getByRole('button', { exact: true, name: 'Add expense' });
    await trigger.click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabelText('What was it for?').fill('Invalid sample');
    await dialog.getByLabelText('Amount (EUR)').fill('10000001');
    await dialog.getByRole('button', { name: 'Add sample expense' }).click();

    await expect.element(dialog.getByRole('alert')).toMatchTextContent('Check the description');
    expect(onSave).not.toHaveBeenCalled();
    await userEvent.keyboard('{Escape}');
    await trigger.click();

    await expect.element(dialog.getByLabelText('Amount (EUR)')).toHaveValue('');
    await expect.element(dialog.getByRole('alert')).not.toBeInTheDocument();
});
