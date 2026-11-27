import { page } from 'vitest/browser';
import { it, expect, onTestFinished } from 'vitest';

import { renderSelect } from './utils/page';

it.for([
    'General or annual assessment',
    'PrivateConsultingContractForCustomerWithAnUnbrokenNameAndDistinctiveClientSuffix',
])('keeps the full option readable with enlarged text: %s', async (label) => {
    const previous = {
        width: innerWidth,
        height: innerHeight,
        fontSize: document.documentElement.style.fontSize,
    };
    onTestFinished(async () => {
        document.documentElement.style.fontSize = previous.fontSize;
        await page.viewport(previous.width, previous.height);
    });
    await page.viewport(320, 844);
    document.documentElement.style.fontSize = '200%';
    const screen = await renderSelect(label);
    await screen.getByRole('combobox', { name: 'Income source' }).click();
    const option = page.getByRole('option', { name: label });
    await expect.element(option).toBeVisible();
    const popup = page.getByRole('listbox').element().getBoundingClientRect();
    expect(popup.left).toBeGreaterThanOrEqual(0);
    expect(popup.right).toBeLessThanOrEqual(320);
    const mark = option.element().querySelector('svg')!.getBoundingClientRect();
    const text = document.createTreeWalker(option.element(), NodeFilter.SHOW_TEXT);
    while (text.nextNode()) {
        const range = document.createRange();
        range.selectNodeContents(text.currentNode);
        for (const rect of range.getClientRects()) {
            expect(rect.left).toBeGreaterThanOrEqual(popup.left);
            expect(rect.right).toBeLessThanOrEqual(mark.left);
        }
    }
});
