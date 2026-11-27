import { it, expect } from 'vitest';
import { page } from 'vitest/browser';

import { setTheme, setViewport, enlargeText } from '@/tests/helpers/browser';

import { renderDashboard } from './utils/page';

const cases = [
    { width: 320, theme: 'light' },
    { width: 390, theme: 'dark' },
    { width: 768, theme: 'light' },
    { width: 1440, theme: 'dark' },
];

it.for(cases)('fits a $width px viewport in $theme mode', async ({ width, theme }) => {
    await setViewport(width, 900);
    setTheme(theme);
    const screen = await renderDashboard();

    await expect.element(screen.getByRole('heading', { level: 1 })).toBeVisible();
    expect(document.documentElement.scrollWidth).toBe(width);
});

it('keeps navigation usable with enlarged text on a narrow screen', async () => {
    await setViewport(320, 844);
    enlargeText();
    const screen = await renderDashboard();

    expect(document.documentElement.scrollWidth).toBe(320);
    await screen
        .getByRole('navigation', { name: 'Mobile dashboard' })
        .getByRole('button', { exact: true, name: 'Expenses' })
        .click();

    await expect.element(screen.getByRole('heading', { level: 1, name: 'Expenses' })).toBeVisible();
    expect(document.documentElement.scrollWidth).toBe(320);
});

it.for([390, 768, 1440])('aligns the logo and workspace breadcrumb at %s px', async (width) => {
    await setViewport(width, 900);
    const screen = await renderDashboard();
    const header = screen.getByRole('banner').element();
    const row = header.getBoundingClientRect();
    const contentLeft = screen
        .getByRole('heading', { level: 1 })
        .element()
        .getBoundingClientRect().left;
    const label = screen
        .getByRole('banner')
        .getByText('Family', { exact: true })
        .element()
        .getBoundingClientRect();

    if (width < 1024) await screen.getByRole('button', { name: 'Open sidebar' }).click();
    const brand = (
        width < 1024 ? page.getByRole('dialog', { name: 'Dashboard navigation' }) : screen
    )
        .getByRole('link', { name: 'Kivo home' })
        .element();
    await expect
        .poll(() =>
            width < 1024
                ? brand.querySelector('span > span')!.getBoundingClientRect().left
                : contentLeft,
        )
        .toBe(label.left);
    const wordmark = brand.querySelector('span > span')!.getBoundingClientRect();
    const brandRow = brand.parentElement!.getBoundingClientRect();

    expect(brandRow.height).toBe(row.height);
    expect(
        Math.abs(
            label.top +
                label.height / 2 -
                row.top -
                (wordmark.top + wordmark.height / 2 - brandRow.top),
        ),
    ).toBeLessThan(1);
    expect(label.left).toBe(width < 1024 ? wordmark.left : contentLeft);
});
