import { it, expect } from 'vitest';
import { page } from 'vitest/browser';

import { renderForm } from './utils/page';

it('explains unavailable password recovery and restores focus', async () => {
    const screen = await renderForm();
    const trigger = screen.getByRole('button', { exact: true, name: 'Forgot password?' });

    await trigger.click();

    await expect
        .element(page.getByRole('dialog'))
        .toMatchTextContent('Password recovery is unavailable right now.');

    await page.getByRole('button', { exact: true, name: 'Got it' }).click();

    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
});
