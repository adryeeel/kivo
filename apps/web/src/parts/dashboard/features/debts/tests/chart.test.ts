import { it, expect } from 'vitest';
import { userEvent } from 'vitest/browser';

import { setViewport } from '@/tests/helpers/browser';

import { renderDebts } from './utils/page';

it('shows estimate assumptions beside the chart on wide screens and inline on phones', async () => {
    await setViewport(1280, 900);
    const screen = await renderDebts();
    const aside = screen.getByRole('complementary', { name: 'Debt estimate assumptions' });
    const figure = screen.getByRole('figure', {
        name: 'Estimated debt balance after each payment',
    });
    await expect.element(aside).toBeVisible();
    expect(aside.element().getBoundingClientRect().left).toBeGreaterThan(
        figure.element().getBoundingClientRect().right,
    );

    await setViewport(390, 844);
    const trigger = screen.getByRole('button', { name: 'How estimates work' });
    await expect.element(aside).not.toBeInTheDocument();
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
    await trigger.click();
    await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect
        .element(screen.getByRole('region', { name: 'Debt estimate assumptions' }))
        .toMatchTextContent('Each month, Kivo applies');
    await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
});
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
