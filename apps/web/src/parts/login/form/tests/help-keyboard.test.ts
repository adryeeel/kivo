import { it, expect } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { reduceMotion } from '@kivo/vitest/helpers';

import { renderForm } from './utils/page';

it('keeps help keyboard-operable with reduced motion', async () => {
    await reduceMotion();

    const screen = await renderForm();
    const trigger = screen.getByRole('button', { exact: true, name: 'Forgot password?' });

    await screen.getByRole('textbox', { name: 'Email address' }).fill('ana@example.com');
    await userEvent.keyboard('{Tab}');
    await expect.element(trigger).toHaveFocus();
    await userEvent.keyboard('{Enter}');

    const dialog = page.getByRole('dialog', { name: 'Password recovery' });
    await expect.element(dialog).toBeVisible();

    await userEvent.keyboard('{Escape}');

    await expect.element(dialog).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
});
