import { it, expect } from 'vitest';
import { userEvent } from 'vitest/browser';

import { mockPersonalDashboard } from '../../../const/personal-data';

import { renderOverview } from './utils/page';

it('reads income and combined spending with the keyboard without presenting them as net worth', async () => {
    const screen = await renderOverview({ data: mockPersonalDashboard });
    const figure = screen.getByRole('figure', { name: 'Monthly income and spending' });
    const chart = figure.getByRole('application', { name: 'Income and spending history' });
    await expect.element(chart).toBeVisible();
    chart.element().focus();
    const tooltip = figure.getByRole('status');

    await expect.element(tooltip).toMatchTextContent('September 2026');
    await expect.element(tooltip).toMatchTextContent('€1,617');
    await expect.element(tooltip).toMatchTextContent('€452');
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await expect.element(tooltip).toMatchTextContent('November 2026');
    await expect.element(tooltip).toMatchTextContent('€2,830.50');
    await expect.element(tooltip).toMatchTextContent('€594.08');
    await expect.element(figure).toMatchTextContent('Before debt and tax payments.');
});

it('compares bill payments with their plan and shows one-offs and savings separately', async () => {
    const screen = await renderOverview();
    await expect.element(screen.getByText('Last 30 days', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('€1,325', { exact: true })).toBeVisible();
    await expect
        .element(screen.getByText('1.1% higher compared with the previous 30 days'))
        .toBeVisible();
    await expect.element(screen.getByText(/Recorded through/)).not.toBeInTheDocument();
    const spending = screen.getByRole('figure', { name: 'Monthly bills and one-off expenses' });
    const spendingChart = spending.getByRole('application', { name: 'Family expense history' });
    await expect.element(spendingChart).toBeVisible();
    spendingChart.element().focus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    const spendingTooltip = spending.getByRole('status');
    await expect.element(spendingTooltip).toMatchTextContent('November 2026');
    await expect.element(spendingTooltip).toMatchTextContent('€1,012');
    await expect.element(spendingTooltip).toMatchTextContent('€1,018');

    await expect.element(spendingTooltip).toMatchTextContent('€268');

    const savings = screen.getByRole('figure', { name: 'Monthly savings for A summer together' });
    const chart = savings.getByRole('application', { name: 'Goal savings history' });
    await expect.element(chart).toBeVisible();
    chart.element().focus();
    const tooltip = savings.getByRole('status');

    await expect.element(tooltip).toMatchTextContent('September 2026');
    await expect.element(tooltip).toMatchTextContent('€260');
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await expect.element(tooltip).toMatchTextContent('November 2026');
    await expect.element(tooltip).toMatchTextContent('€740');
    await expect
        .element(spending)
        .toMatchTextContent(
            'November 2026: bills paid €1,012, recurring bill plan €1,018, one-off expenses €268.',
        );
});
