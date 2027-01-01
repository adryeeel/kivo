import { it, expect } from 'vitest';
import { userEvent } from 'vitest/browser';
import { mockPersonalDashboard } from '@dashboard/preview/personal-data';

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

it('compares total spending and agreed contributions with a monthly breakdown', async () => {
    const screen = await renderOverview();
    const spending = screen.getByRole('figure', {
        name: 'Monthly spending and agreed contributions',
    });
    const spendingChart = spending.getByRole('group', { name: 'Family expense history' });
    await expect.element(spendingChart).toBeVisible();
    await expect.element(spendingChart.getByText('Jun', { exact: true })).not.toBeInTheDocument();
    await expect.element(spendingChart.getByText('Sept', { exact: true })).toBeVisible();
    await expect.element(spendingChart.getByText('Nov', { exact: true })).toBeVisible();
    const spendingTooltip = spending.getByRole('status');
    await expect.element(spendingTooltip).toMatchTextContent('November 2026');
    spendingChart.getByRole('radio', { name: 'November 2026' }).element().focus();
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    await expect.element(spendingTooltip).toMatchTextContent('September 2026');
    await expect.element(spendingTooltip).toMatchTextContent('€1,260');
    await expect
        .element(spending.getByRole('link', { name: /View Sept/ }))
        .toHaveAttribute('href', '/family/expenses?month=2026-09');
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await expect.element(spendingTooltip).toMatchTextContent('November 2026');
    await expect.element(spendingTooltip).toMatchTextContent('€1,012');
    await expect.element(spendingTooltip).toMatchTextContent('€1,280');
    await expect.element(spendingTooltip).toMatchTextContent('€1,800');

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
            'November 2026: total spent €1,280, recurring bills €1,012, one-off expenses €268, agreed contributions €1,800.',
        );
});
