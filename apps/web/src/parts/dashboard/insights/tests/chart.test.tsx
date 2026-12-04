import { it, expect } from 'vitest';
import { userEvent } from 'vitest/browser';

import { setViewport, enlargeText } from '@/tests/helpers/browser';

import { renderInsights, InsightsSubject } from './utils/page';
it('reads calendar-day spending with Recharts keys and distinguishes future days and shorter months', async () => {
    await userEvent.hover(document.body, { position: { x: 0, y: 0 } });
    const screen = await renderInsights();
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
    await screen.rerender(<InsightsSubject month='2026-10' />);
    chart.element().focus();
    for (let day = 1; day <= 31; day++) {
        await userEvent.keyboard('{ArrowRight}');
        await expect.element(tooltip).toMatchTextContent(`${day} Oct`);
    }
    await expect.element(tooltip).toMatchTextContent('31 Oct / 30 Sept');
    await expect.element(tooltip).toMatchTextContent('October 2026€1,355');
});

it('fits the Recharts tooltip at 320px with enlarged text and keeps the comparison readable', async () => {
    await setViewport(320, 844);
    enlargeText();
    await userEvent.hover(document.body, { position: { x: 0, y: 0 } });
    const screen = await renderInsights();
    const figure = screen.getByRole('figure', { name: /Cumulative household spending/ });
    const chart = figure.getByRole('application', { name: 'Daily spending' });
    await expect.element(chart).toBeVisible();
    chart.element().focus();
    await userEvent.keyboard('{ArrowRight}');
    const tooltip = figure.getByRole('status');
    await expect.element(tooltip).toMatchTextContent('1 Nov / 1 Oct');
    const bounds = tooltip.element().getBoundingClientRect();
    expect(bounds.left).toBeGreaterThanOrEqual(0);
    expect(bounds.right).toBeLessThanOrEqual(320);
    expect(document.documentElement.scrollWidth).toBe(320);
});
