import { it, expect } from 'vitest';
import { page } from 'vitest/browser';

import { setViewport, enlargeText } from '@/tests/helpers/browser';

import { renderDebts } from './utils/page';
it('keeps the personal debt planner and editor usable at 320px with enlarged text', async () => {
    await setViewport(320, 844);
    enlargeText();
    const screen = await renderDebts();
    await screen.getByRole('button', { name: 'Edit payoff plan' }).click();
    const planner = page.getByRole('dialog', { name: 'Build your payoff plan' });
    await expect.element(planner.getByLabelText('Monthly debt budget (EUR)')).toBeVisible();
    expect(document.documentElement.scrollWidth).toBe(320);
    const planPopup = planner.element();
    expect(planPopup.scrollWidth).toBeLessThanOrEqual(planPopup.clientWidth);
    await planner.getByRole('button', { name: 'Done' }).click();
    await screen.getByRole('button', { exact: true, name: 'Add debt' }).click();
    const dialog = page.getByRole('dialog', { name: 'Add a debt' });
    const popup = dialog.element();
    expect(popup.scrollWidth).toBeLessThanOrEqual(popup.clientWidth);
    await dialog.getByLabelText('Debt name').fill('Test');
    await dialog.getByLabelText('Outstanding balance (EUR)').fill('100');
    await dialog.getByLabelText('Fixed annual interest (%)').fill('101');
    await dialog.getByLabelText('Minimum monthly payment (EUR)').fill('10');
    await dialog.getByRole('button', { name: 'Save sample debt' }).click();
    await expect.element(dialog.getByRole('alert')).toMatchTextContent('between 0 and 100%');
});
