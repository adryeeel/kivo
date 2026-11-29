import { it, expect } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { setViewport, enlargeText } from '@/tests/helpers/browser';

import { renderExpenses } from './utils/page';
it('keeps the expense description below the close button at narrow widths with enlarged text', async () => {
    await setViewport(320, 844);
    enlargeText();
    const screen = await renderExpenses();
    await screen.getByRole('button', { exact: true, name: 'Add expense' }).click();
    const dialog = page.getByRole('dialog');
    const popup = dialog.element();
    const close = dialog
        .getByRole('button', { exact: true, name: 'Close' })
        .element()
        .getBoundingClientRect();
    const titleText = document.createRange();
    titleText.selectNodeContents(popup.querySelector('[data-slot="dialog-title"]')!);
    const title = titleText.getBoundingClientRect();
    const description = popup
        .querySelector('[data-slot="dialog-description"]')!
        .getBoundingClientRect();

    expect(description.top).toBeGreaterThanOrEqual(close.bottom);
    expect(title.right).toBeLessThanOrEqual(close.left);
    expect(document.documentElement.scrollWidth).toBe(320);
    expect(popup.scrollWidth).toBeLessThanOrEqual(popup.clientWidth);
    await userEvent.keyboard('{Escape}');
});
