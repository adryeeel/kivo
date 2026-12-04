import { it, expect } from 'vitest';
import { render } from 'vitest-browser-react';

import { ChartTooltipRow } from '../index';

it('renders the caller’s formatted value with or without a series label', async () => {
    const screen = await render(
        <output>
            <ChartTooltipRow label='Spending' value='€12.34' />
            <ChartTooltipRow label={undefined} value='No record' />
        </output>,
    );

    const readout = screen.getByRole('status');
    await expect.element(readout.getByText('Spending', { exact: true })).toBeVisible();
    await expect.element(readout.getByText('€12.34', { exact: true })).toBeVisible();
    await expect.element(readout.getByText('No record', { exact: true })).toBeVisible();
});
