import { it, expect } from 'vitest';

import { mockDashboard } from '@/parts/dashboard/const/mock-data';

import { renderInsights } from './utils/page';
it('shows an empty state without dividing by zero when no expenses are recorded', async () => {
    const screen = await renderInsights({ data: { ...mockDashboard, expenses: [] } });
    await expect.element(screen.getByText('No spending to explore yet')).toBeVisible();
    await expect.element(screen.getByText(/NaN|Infinity/)).not.toBeInTheDocument();
});
