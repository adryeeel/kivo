import { it, expect } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { renderExpenses } from './utils/page';
it('restores focus after dismissing the expense dialog with Escape', async () => {
    const screen = await renderExpenses();
    const trigger = screen.getByRole('button', { exact: true, name: 'Add expense' });

    await trigger.click();
    await userEvent.keyboard('{Escape}');

    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
});
