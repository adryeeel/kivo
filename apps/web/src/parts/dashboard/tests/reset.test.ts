import { it, expect } from 'vitest';
import { page } from 'vitest/browser';

import { renderDashboard } from './utils/page';

it('resets both workspaces after navigating between their expense views', async () => {
    const screen = await renderDashboard();

    await screen.getByRole('button', { exact: true, name: 'Add expense' }).click();
    let dialog = page.getByRole('dialog');
    await dialog.getByLabelText('What was it for?').fill('Shared reset example');
    await dialog.getByLabelText('Amount (EUR)').fill('12');
    await dialog.getByRole('button', { name: 'Add sample expense' }).click();

    await screen.getByRole('button', { name: /^Switch space:/ }).click();
    await page.getByRole('menuitemradio', { exact: true, name: 'Personal' }).click();
    await screen.getByRole('button', { exact: true, name: 'Add expense' }).click();
    dialog = page.getByRole('dialog');
    await dialog.getByLabelText('What was it for?').fill('Private reset example');
    await dialog.getByLabelText('Amount (EUR)').fill('5');
    await dialog.getByRole('button', { name: 'Add sample expense' }).click();

    await screen.getByRole('button', { name: 'Help & preview' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Reset sample data' }).click();

    await expect.element(screen.getByText('Sample data reset.')).toBeVisible();
    await expect
        .element(screen.getByRole('button', { name: /Private reset example/ }))
        .not.toBeInTheDocument();

    await screen.getByRole('button', { name: /^Switch space:/ }).click();
    await page.getByRole('menuitemradio', { exact: true, name: 'Family' }).click();
    await expect
        .element(
            screen
                .getByRole('region', { name: 'Monthly spending' })
                .getByText('€1,280', { exact: true }),
        )
        .toBeVisible();
    await screen.getByRole('button', { name: 'View all expenses' }).click();
    await expect
        .element(screen.getByRole('button', { name: /Shared reset example/ }))
        .not.toBeInTheDocument();
});
