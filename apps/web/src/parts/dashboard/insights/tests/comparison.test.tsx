import { it, expect } from 'vitest';

import { renderInsights, InsightsSubject } from './utils/page';

it('explains spending changes and reports the category selected', async () => {
    const screen = await renderInsights();

    await expect.element(screen.getByText('€1,280', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('€182.86', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('€75 lower compared with October 2026')).toBeVisible();
    await expect.element(screen.getByText('November rent', { exact: true })).toBeVisible();
    await expect
        .element(screen.getByRole('link', { name: 'Explore Groceries expenses' }))
        .toMatchTextContent('€26 lower compared with October 2026');

    await expect
        .element(screen.getByRole('link', { name: 'Explore Groceries expenses' }))
        .toHaveAttribute('href', '/dashboard/family/expenses?month=2026-11&category=Groceries');
});

it('does not claim a comparison when the earlier month is unavailable', async () => {
    const screen = await renderInsights();

    await screen.rerender(<InsightsSubject month='2026-09' />);

    await expect.element(screen.getByText('No earlier month available.')).toBeVisible();
    await expect
        .element(screen.getByRole('link', { name: 'Explore Home expenses' }))
        .not.toMatchTextContent('compared with');
});
