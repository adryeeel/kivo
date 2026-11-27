import { it, expect } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { setViewport, enlargeText } from '@/tests/helpers/browser';

import { renderDashboard } from './utils/page';

it('reads calendar-day spending with Recharts keys and distinguishes future days and shorter months', async () => {
    const screen = await renderDashboard();
    const figure = screen.getByRole('figure', { name: /Cumulative household spending/ });
    const chart = figure.getByRole('application', { name: 'Daily spending' });
    await expect.element(chart).toBeVisible();
    chart.element().focus();
    const tooltip = figure.getByRole('status');
    await expect.element(tooltip).toMatchTextContent('Start of month');
    for (let day = 1; day <= 5; day++) {
        await userEvent.keyboard('{ArrowRight}');
        await expect.element(tooltip).toMatchTextContent(`${day} Nov / ${day} Oct`);
    }
    await expect.element(tooltip).toMatchTextContent('November 2026€928');
    await expect.element(tooltip).toMatchTextContent('October 2026€930');
    for (let day = 6; day <= 30; day++) {
        await userEvent.keyboard('{ArrowRight}');
        await expect.element(tooltip).toMatchTextContent(`${day} Nov / ${day} Oct`);
    }
    await expect.element(tooltip).toMatchTextContent('Not yet recorded');
    await expect.element(tooltip).toMatchTextContent('October 2026€1,355');
    await screen.getByRole('combobox', { name: 'Select month' }).click();
    await page.getByRole('option', { exact: true, name: 'October 2026' }).click();
    chart.element().focus();
    for (let day = 1; day <= 31; day++) {
        await userEvent.keyboard('{ArrowRight}');
        await expect.element(tooltip).toMatchTextContent(`${day} Oct`);
    }
    await expect.element(tooltip).toMatchTextContent('31 Oct / 30 Sept');
    await expect.element(tooltip).toMatchTextContent('October 2026€1,355');
});

it('reads the library debt chart through payoff and resets when the monthly plan changes', async () => {
    const screen = await renderDashboard();
    await screen.getByRole('combobox', { name: 'Select workspace' }).click();
    await page.getByRole('option', { exact: true, name: 'Personal' }).click();
    await screen.getByRole('button', { name: 'View payoff plan' }).click();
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

it('fits the Recharts tooltip at 320px with enlarged text and keeps spending before balances', async () => {
    await setViewport(320, 844);
    enlargeText();
    const screen = await renderDashboard();
    const figure = screen.getByRole('figure', { name: /Cumulative household spending/ });
    const chart = figure.getByRole('application', { name: 'Daily spending' });
    const balances = screen.getByRole('heading', { name: 'Family balances' });
    await expect.element(chart).toBeVisible();
    expect(chart.element().getBoundingClientRect().top).toBeLessThan(
        balances.element().getBoundingClientRect().top,
    );
    chart.element().focus();
    await userEvent.keyboard('{ArrowRight}');
    const tooltip = figure.getByRole('status');
    await expect.element(tooltip).toMatchTextContent('1 Nov / 1 Oct');
    const bounds = tooltip.element().getBoundingClientRect();
    expect(bounds.left).toBeGreaterThanOrEqual(0);
    expect(bounds.right).toBeLessThanOrEqual(320);
    expect(document.documentElement.scrollWidth).toBe(320);
});
