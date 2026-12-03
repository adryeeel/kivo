import { it, expect } from 'vitest';
import { page } from 'vitest/browser';

import { renderDashboard } from './utils/page';
it('shares an agreed contribution while keeping earnings and taxes out of Family', async () => {
    const screen = await renderDashboard();
    await screen.getByRole('button', { name: /^Switch space:/ }).click();
    await page.getByRole('menuitemradio', { exact: true, name: 'Personal' }).click();
    await screen.getByRole('button', { name: 'View income & taxes' }).click();
    await screen.getByRole('button', { name: 'Change your contribution' }).click();
    const form = screen.getByRole('form', { name: 'Your household contribution' });
    await form.getByLabelText('Your agreed contribution (EUR)').fill('750');
    await form.getByRole('button', { name: 'Share sample contribution' }).click();
    await screen.getByRole('button', { name: /^Switch space:/ }).click();
    await page.getByRole('menuitemradio', { exact: true, name: 'Family' }).click();
    await expect.element(screen.getByText('€750', { exact: true }).last()).toBeVisible();
    await expect
        .element(
            screen
                .getByRole('region', { name: 'Monthly spending' })
                .getByText('€1,280', { exact: true }),
        )
        .toBeVisible();
    await expect.element(screen.getByText('€60', { exact: true }).first()).toBeVisible();
    await expect
        .element(
            screen
                .getByRole('navigation', { name: 'Family dashboard' })
                .getByRole('button', { name: 'Income & taxes' }),
        )
        .not.toBeInTheDocument();
    for (const text of [
        'November salary',
        'Website project',
        'SS contribution notice',
        '€2,830.50',
    ])
        await expect.element(screen.getByText(text, { exact: true })).not.toBeInTheDocument();
    await screen.getByRole('button', { name: /The weekly shop/ }).click();
    await expect.element(page.getByRole('dialog')).toMatchTextContent('Split equally');
});
