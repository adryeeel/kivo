import { it, expect } from 'vitest';
import { userEvent } from 'vitest/browser';

import { renderDebts } from './utils/page';
it('reads the library debt chart through payoff and resets when the monthly plan changes', async () => {
    const screen = await renderDebts();
    const figure = screen.getByRole('figure', {
        name: 'Estimated debt balance after each payment',
    });
    const chart = figure.getByRole('application', { name: 'Debt payoff' });
    await expect.element(chart).toBeVisible();
    chart.element().focus();
    const tooltip = figure.getByRole('status');
    for (let month = 1; month <= 21; month++) {
        await userEvent.keyboard('{ArrowRight}');
        const date = new Intl.DateTimeFormat('en-IE', {
            month: 'long',
            year: 'numeric',
            timeZone: 'UTC',
        }).format(new Date(Date.UTC(2026, 10 + month, 1)));
        await expect.element(tooltip).toMatchTextContent(date);
    }
    await expect.element(tooltip).toMatchTextContent('August 2028Remaining debt€0');
    await screen.getByLabelText('Monthly debt budget (EUR)').fill('800');
    chart.element().focus();
    await expect.element(tooltip).toMatchTextContent('NowRemaining debt€10,260');
    for (let month = 1; month <= 14; month++) {
        await userEvent.keyboard('{ArrowRight}');
        const date = new Intl.DateTimeFormat('en-IE', {
            month: 'long',
            year: 'numeric',
            timeZone: 'UTC',
        }).format(new Date(Date.UTC(2026, 10 + month, 1)));
        await expect.element(tooltip).toMatchTextContent(date);
    }
    await expect.element(tooltip).toMatchTextContent('January 2028Remaining debt€0');
});
