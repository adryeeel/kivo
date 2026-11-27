import { it, expect } from 'vitest';
import { page } from 'vitest/browser';

import { renderDialog } from './utils/page';

it('blurs the backdrop while keeping the dialog content sharp', async () => {
    const screen = await renderDialog();

    await screen.getByRole('button', { name: 'Open details' }).click();

    const popup = page.getByRole('dialog');
    const backdrop = document.querySelector('[data-slot="dialog-overlay"]');

    await expect.element(popup).toBeVisible();
    expect(backdrop).not.toBeNull();
    expect(getComputedStyle(backdrop!).backdropFilter).toMatch(/blur\([1-9]/);
    expect(getComputedStyle(popup.element()).filter).toBe('none');
});
