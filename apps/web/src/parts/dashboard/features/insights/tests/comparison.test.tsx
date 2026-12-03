import { it, vi, expect } from 'vitest';

import type { Category } from '@/parts/dashboard/helpers/finance';

import { renderInsights, InsightsSubject } from './utils/page';

it('explains spending changes and reports the category selected', async () => {
    const onCategorySelect = vi.fn<(category: Category) => void>();
    const screen = await renderInsights({ onCategorySelect });

    await expect.element(screen.getByText('€1,280', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('€182.86', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('€75 lower compared with October 2026')).toBeVisible();
    await expect.element(screen.getByText('November rent', { exact: true })).toBeVisible();
    await expect
        .element(screen.getByRole('button', { name: 'Explore Groceries expenses' }))
        .toMatchTextContent('€26 lower compared with October 2026');

    await screen.getByRole('button', { name: 'Explore Groceries expenses' }).click();

    expect(onCategorySelect).toHaveBeenCalledExactlyOnceWith('Groceries');
});

it('does not claim a comparison when the earlier month is unavailable', async () => {
    const screen = await renderInsights();

    await screen.rerender(<InsightsSubject month='2026-09' />);

    await expect.element(screen.getByText('No earlier month available.')).toBeVisible();
    await expect
        .element(screen.getByRole('button', { name: 'Explore Home expenses' }))
        .not.toMatchTextContent('compared with');
});
