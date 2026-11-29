import { it, expect } from 'vitest';
import { page } from 'vitest/browser';

import { setViewport, enlargeText } from '@/tests/helpers/browser';

import { renderIncome } from './utils/page';
it('fits the income editor at 320px with enlarged text', async () => {
    await setViewport(320, 844);
    enlargeText();
    const screen = await renderIncome();
    await screen.getByRole('button', { exact: true, name: 'Add income' }).click();
    const dialog = page.getByRole('dialog', { name: 'Add private income' });
    expect(dialog.element().scrollWidth).toBeLessThanOrEqual(dialog.element().clientWidth);
    expect(
        getComputedStyle(document.querySelector('[data-slot="dialog-overlay"]')!).backdropFilter,
    ).toMatch(/blur\([1-9]/);
});
