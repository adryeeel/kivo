import { it, vi, expect } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { setViewport, enlargeText } from '@/tests/helpers/browser';

import { renderGoals } from './utils/page';

it('validates a goal contribution before saving and restores focus', async () => {
    const onContribute = vi.fn<(goalId: string, amountMinor: number) => void>();
    const screen = await renderGoals(onContribute);
    const trigger = screen.getByRole('button', { name: 'Mark as saved for A summer together' });
    await trigger.click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabelText('Amount (EUR)').fill('0');
    await dialog.getByRole('button', { name: 'Mark sample amount as saved' }).click();

    await expect.element(dialog.getByRole('alert')).toMatchTextContent('Enter an amount');
    expect(onContribute).not.toHaveBeenCalled();

    await dialog.getByLabelText('Amount (EUR)').fill('60');
    await dialog.getByRole('button', { name: 'Mark sample amount as saved' }).click();

    expect(onContribute).toHaveBeenCalledExactlyOnceWith('summer', 6000);
    await expect.element(dialog).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
});

it('fits the saving dialog at 320px with enlarged text and cancels without saving', async () => {
    await setViewport(320, 844);
    enlargeText();
    const onContribute = vi.fn<(goalId: string, amountMinor: number) => void>();
    const screen = await renderGoals(onContribute);
    const trigger = screen.getByRole('button', { name: 'Mark as saved for A summer together' });
    await trigger.click();
    const popup = page.getByRole('dialog').element();

    expect(popup.scrollWidth).toBeLessThanOrEqual(popup.clientWidth);
    await userEvent.keyboard('{Escape}');
    await expect.element(trigger).toHaveFocus();
    expect(onContribute).not.toHaveBeenCalled();
});

it('clears a canceled validation error before the next contribution', async () => {
    const screen = await renderGoals();
    const trigger = screen.getByRole('button', { name: 'Mark as saved for A summer together' });
    await trigger.click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabelText('Amount (EUR)').fill('0');
    await dialog.getByRole('button', { name: 'Mark sample amount as saved' }).click();
    await expect.element(dialog.getByRole('alert')).toBeVisible();

    await userEvent.keyboard('{Escape}');
    await expect.element(dialog).not.toBeInTheDocument();
    await trigger.click();

    await expect.element(dialog.getByRole('alert')).not.toBeInTheDocument();
    await expect.element(dialog.getByLabelText('Amount (EUR)')).toHaveValue('');
});
