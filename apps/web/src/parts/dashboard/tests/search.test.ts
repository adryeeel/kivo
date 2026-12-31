import { it, expect } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { renderDashboard } from './utils/page';

it('opens an older receipt and returns to the same search', async () => {
    const screen = await renderDashboard();
    const trigger = screen.getByRole('button', { name: 'Search this space' });
    await userEvent.keyboard('{Control>}k{/Control}');
    const search = page.getByRole('searchbox', { name: 'Search pages and receipts' });
    await expect.element(search).toHaveFocus();
    await search.fill('train tickets');
    await userEvent.keyboard('{Enter}');

    const receipt = page.getByRole('dialog', { name: 'Train tickets' });
    await expect.element(receipt).toMatchTextContent('29 Oct 2026');
    await expect.element(receipt).toMatchTextContent('€45');
    await receipt.getByRole('button', { name: 'Back to results' }).click();
    await expect.element(search).toHaveValue('train tickets');
    await expect.element(search).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await expect.element(trigger).toHaveFocus();
});

it('limits search to the active space and supports page navigation', async () => {
    const screen = await renderDashboard();
    await screen.getByRole('button', { name: 'Search this space' }).click();
    const search = page.getByRole('searchbox', { name: 'Search pages and receipts' });
    await search.fill('headphones');
    await expect.element(page.getByText(/^No matches/)).toBeVisible();

    await search.fill('goals');
    await page.getByRole('dialog').getByRole('link', { name: 'Goals' }).click();
    await expect.element(screen.getByRole('heading', { level: 1, name: 'Goals' })).toBeVisible();
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
});
