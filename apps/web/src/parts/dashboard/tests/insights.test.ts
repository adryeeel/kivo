import { it, expect } from 'vitest';
import { page } from 'vitest/browser';

import { setViewport, enlargeText } from '@/tests/helpers/browser';

import { renderDashboard } from './utils/page';
it('explains category changes and drills into the selected month and category', async () => {
    const screen = await renderDashboard();
    const navigation = screen.getByRole('navigation', { name: 'Family dashboard' });

    await navigation.getByRole('button', { exact: true, name: 'Insights' }).click();
    await expect.element(screen.getByText('€1,280', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('€182.86', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('€75 lower compared with October 2026')).toBeVisible();
    await expect
        .element(screen.getByRole('button', { name: 'Explore Groceries expenses' }))
        .toMatchTextContent('€26 lower compared with October 2026');
    await expect.element(screen.getByText('November rent', { exact: true })).toBeVisible();
    await screen.getByRole('button', { name: 'Explore Groceries expenses' }).click();
    await expect
        .element(screen.getByRole('combobox', { name: 'Filter by category' }))
        .toMatchTextContent('Groceries');
    await expect.element(screen.getByRole('button', { name: /The weekly shop/ })).toBeVisible();

    await navigation.getByRole('button', { exact: true, name: 'Insights' }).click();
    await screen.getByRole('combobox', { name: 'Select month' }).click();
    await page.getByRole('option', { name: 'September 2026' }).click();
    await expect.element(screen.getByText('No earlier month available.')).toBeVisible();
    await expect
        .element(screen.getByRole('button', { name: 'Explore Home expenses' }))
        .not.toMatchTextContent('compared with');
});

it('provides private insights from the mobile dock without mixing family payments', async () => {
    await setViewport(320, 844);
    enlargeText();
    const screen = await renderDashboard();
    await screen.getByRole('banner').getByRole('button', { name: 'Open sidebar' }).click();
    const sidebar = page.getByRole('dialog', { name: 'Sidebar' });
    await sidebar.getByRole('button', { name: /^Switch space:/ }).click();
    await page.getByRole('menuitemradio', { exact: true, name: 'Personal' }).click();
    await sidebar.getByRole('button', { exact: true, name: 'Overview' }).click();
    const dock = screen.getByRole('navigation', { name: 'Mobile dashboard' });
    await dock.getByRole('button', { exact: true, name: 'Insights' }).click();
    await expect.element(screen.getByRole('heading', { level: 1, name: 'Insights' })).toBeVisible();
    await expect.element(screen.getByText('€167.40', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('€33.48', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('New headphones', { exact: true })).toBeVisible();
    await expect
        .element(screen.getByRole('button', { name: 'Explore Home expenses' }))
        .not.toBeInTheDocument();
    expect(document.documentElement.scrollWidth).toBe(320);
    await expect
        .element(dock.getByRole('button', { name: 'Open sidebar' }))
        .not.toBeInTheDocument();
});
