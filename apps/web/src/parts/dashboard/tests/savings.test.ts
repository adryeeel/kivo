import { it, expect } from 'vitest';
import { page } from 'vitest/browser';

import { renderDashboard } from './utils/page';

it('creates and funds a personal savings goal without changing family goals or personal spending', async () => {
    const screen = await renderDashboard();
    const personal = screen.getByRole('navigation', { name: 'Personal dashboard' });
    const family = screen.getByRole('navigation', { name: 'Family dashboard' });
    const switchSpace = async (name: 'Family' | 'Personal') => {
        await screen.getByRole('button', { name: /^Switch space:/ }).click();
        await page.getByRole('menuitemradio', { name, exact: true }).click();
    };

    await switchSpace('Personal');
    await personal.getByRole('button', { name: 'Savings' }).click();
    await expect.element(screen.getByText('€1,490', { exact: true })).toBeVisible();
    await expect
        .element(screen.getByRole('combobox', { name: 'Select month' }))
        .not.toBeInTheDocument();

    await screen.getByRole('button', { name: 'Add goal' }).click();
    const editor = page.getByRole('dialog', { name: 'Add goal' });
    await editor.getByLabelText('Goal name').fill('Professional course');
    await editor.getByLabelText('Target amount (EUR)').fill('250');
    await editor.getByRole('button', { name: 'Create goal' }).click();
    await screen.getByRole('button', { name: 'Mark as saved for Professional course' }).click();
    const saving = page.getByRole('dialog');
    await saving.getByLabelText('Amount (EUR)').fill('250');
    await saving.getByRole('button', { name: 'Mark sample amount as saved' }).click();
    await expect.element(screen.getByText('€1,740', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('1 of 3 goals reached', { exact: true })).toBeVisible();

    await personal.getByRole('button', { exact: true, name: 'Expenses' }).click();
    await expect.element(screen.getByText('€594.08 spent', { exact: true })).toBeVisible();

    await switchSpace('Family');
    await family.getByRole('button', { exact: true, name: 'Goals' }).click();
    await expect
        .element(screen.getByRole('heading', { name: 'Professional course' }))
        .not.toBeInTheDocument();

    await switchSpace('Personal');
    await personal.getByRole('button', { name: 'Savings' }).click();
    await expect.element(screen.getByText('€1,740', { exact: true })).toBeVisible();
});
