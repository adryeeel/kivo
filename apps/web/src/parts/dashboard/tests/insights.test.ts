import { it, expect } from 'vitest';
import { page } from 'vitest/browser';

import { setViewport, enlargeText } from '@/tests/helpers/browser';

import { renderDashboard } from './utils/page';
it('carries the selected Insights month and category into Expenses', async () => {
    const screen = await renderDashboard();
    const navigation = screen.getByRole('navigation', { name: 'Family dashboard' });

    await navigation.getByRole('link', { exact: true, name: 'Insights' }).click();
    const month = screen.getByRole('combobox', { name: 'Select month' });
    await month.click();
    await page.getByRole('option', { name: 'September 2026' }).click();
    await screen.getByRole('link', { name: 'Explore Home expenses' }).click();

    await expect.element(screen.getByRole('heading', { level: 1, name: 'Expenses' })).toBeVisible();
    await expect.element(month).toMatchTextContent('September 2026');
    await expect
        .element(screen.getByRole('combobox', { name: 'Filter by category' }))
        .toMatchTextContent('Home');
});

it('provides private insights from the mobile dock without mixing family payments', async () => {
    await setViewport(320, 844);
    enlargeText();
    const screen = await renderDashboard();
    await screen.getByRole('banner').getByRole('button', { name: 'Open sidebar' }).click();
    const sidebar = page.getByRole('dialog', { name: 'Sidebar' });
    await sidebar.getByRole('button', { name: /^Switch space:/ }).click();
    await page.getByRole('menuitemradio', { exact: true, name: 'Personal' }).click();
    await expect.element(sidebar).not.toBeInTheDocument();
    const dock = screen.getByRole('navigation', { name: 'Mobile dashboard' });
    await dock.getByRole('link', { exact: true, name: 'Insights' }).click();
    await expect.element(screen.getByRole('heading', { level: 1, name: 'Insights' })).toBeVisible();
    await expect.element(screen.getByText('€167.40', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('€33.48', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('New headphones', { exact: true })).toBeVisible();
    await expect
        .element(screen.getByRole('link', { name: 'Explore Home expenses' }))
        .not.toBeInTheDocument();
    expect(document.documentElement.scrollWidth).toBe(320);
    await expect
        .element(dock.getByRole('button', { name: 'Open sidebar' }))
        .not.toBeInTheDocument();
});
