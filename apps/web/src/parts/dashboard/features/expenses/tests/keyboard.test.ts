import { it, vi, expect } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { setViewport } from '@/tests/helpers/browser';

import type { Expense } from '@/parts/dashboard/helpers/finance';

import { renderExpenses } from './utils/page';

it('picks an available expense date with the keyboard and submits it as a calendar date', async () => {
    const onSave = vi.fn<(expense: Expense) => void>();
    const screen = await renderExpenses({ onSave });
    await screen.getByRole('button', { exact: true, name: 'Add expense' }).click();
    const expense = page.getByRole('dialog', { name: 'Add a shared expense' });
    await expense.getByLabelText('What was it for?').fill('Calendar test');
    await expense.getByLabelText('Amount (EUR)').fill('10');

    const trigger = expense.getByRole('button', { name: 'Choose expense date' });
    trigger.element().focus();
    await userEvent.keyboard('{Enter}');
    const calendar = page.getByRole('dialog', { name: 'Choose expense date' });
    await expect.element(calendar.getByRole('button', { name: /November 26/ })).toHaveFocus();
    await expect.element(calendar.getByRole('button', { name: /November 27/ })).toBeDisabled();
    await userEvent.keyboard('{Escape}');
    await expect.element(calendar).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    await expect.element(calendar.getByRole('button', { name: /November 26/ })).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}{Enter}');
    await expect.element(expense.getByLabelText('Date', { exact: true })).toHaveValue('2026-11-25');
    await expense.getByRole('button', { name: 'Add sample expense' }).click();
    expect(onSave).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ date: '2026-11-25' }));
});

it('restores focus after dismissing the expense dialog with Escape', async () => {
    const screen = await renderExpenses();
    const trigger = screen.getByRole('button', { exact: true, name: 'Add expense' });

    await trigger.click();
    await userEvent.keyboard('{Escape}');

    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
});

it('opens details only from the receipt button and restores that button on dismissal', async () => {
    const screen = await renderExpenses();
    const table = screen.getByRole('table', { name: 'Expenses' });
    await table.getByText('The weekly shop', { exact: true }).click();
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();

    const trigger = table.getByRole('button', { exact: true, name: 'View The weekly shop' });
    trigger.element().focus();
    await userEvent.keyboard('{Enter}');
    const receipt = page.getByRole('dialog', { name: 'The weekly shop' });
    await expect.element(receipt).toHaveAttribute('data-slot', 'sheet-content');
    await expect.element(receipt).toMatchTextContent('The weekly shop');
    await userEvent.keyboard('{Escape}');
    await expect.element(trigger).toHaveFocus();
});

it('shows the mobile receipt in a bottom drawer and returns focus on close', async () => {
    await setViewport(320, 740);
    const screen = await renderExpenses();
    const trigger = screen.getByRole('button', { exact: true, name: 'View The weekly shop' });
    await trigger.click();

    const receipt = page.getByRole('dialog', { name: 'The weekly shop' });
    await expect.element(receipt).toHaveAttribute('data-slot', 'drawer-content');
    await expect.element(receipt).toMatchTextContent('Split equally');
    await expect.poll(() => receipt.element().getBoundingClientRect().bottom).toBe(740);
    await receipt.getByRole('button', { exact: true, name: 'Close' }).click();

    await expect.element(receipt).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
});
