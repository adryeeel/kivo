import { it, expect } from 'vitest';
import { page } from 'vitest/browser';

import { setTheme, setViewport, enlargeText } from '@/tests/helpers/browser';

import { renderDashboard } from './utils/page';

const cases = [
    { width: 320, theme: 'light' },
    { width: 390, theme: 'dark' },
    { width: 768, theme: 'light' },
    { width: 1440, theme: 'dark' },
    { width: 2195, theme: 'dark' },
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

it.for([390, 768, 1440])(
    'aligns sidebar icon and label columns with even group spacing at %s px',
    async (width) => {
        await setViewport(width, 900);
        const screen = await renderDashboard();
        if (width < 768) await screen.getByRole('button', { name: 'Open sidebar' }).click();
        const scope = width < 768 ? page.getByRole('dialog', { name: 'Sidebar' }) : screen;
        const brand = scope.getByRole('link', { name: 'Kivo home' });
        const space = scope.getByRole('button', { name: 'Switch space: Family' });
        const overview = scope
            .getByRole('navigation', { name: 'Family dashboard' })
            .getByRole('button', { exact: true, name: 'Overview' });

        await expect.element(space).toBeVisible();
        const settings = scope.getByRole('button', { exact: true, name: 'Settings' });
        const help = scope.getByRole('button', { exact: true, name: 'Help & preview' });
        const labels = [
            brand.getByText('kivo'),
            space.getByText('Family', { exact: true }),
            overview.getByText('Overview', { exact: true }),
            settings.getByText('Settings'),
            help.getByText('Help & preview'),
        ];
        const lefts = labels.map((label) => label.element().getBoundingClientRect().left);
        expect(Math.max(...lefts) - Math.min(...lefts)).toBeLessThan(1);
        const icons = [
            brand.element().querySelector('img')!,
            space.element().querySelector('svg')!,
            overview.element().querySelector('svg')!,
            settings.element().querySelector('svg')!,
            help.element().querySelector('svg')!,
        ];
        const centers = icons.map((icon) => {
            const bounds = icon.getBoundingClientRect();
            return bounds.left + bounds.width / 2;
        });
        expect(Math.max(...centers) - Math.min(...centers)).toBeLessThan(1);
        const heights = [overview, settings, help].map(
            (row) => row.element().getBoundingClientRect().height,
        );
        expect(Math.max(...heights) - Math.min(...heights)).toBeLessThan(1);
        const brandRow = width < 768 ? brand.element().parentElement! : brand.element();
        const firstGap =
            space.element().getBoundingClientRect().top - brandRow.getBoundingClientRect().bottom;
        const secondGap =
            overview.element().getBoundingClientRect().top -
            space.element().getBoundingClientRect().bottom;
        expect(Math.abs(firstGap - secondGap)).toBeLessThan(1);
    },
);

it('puts the family balance and recent expenses ahead of the history on phones', async () => {
    await setViewport(390, 844);
    const screen = await renderDashboard();
    const dock = screen.getByRole('navigation', { name: 'Mobile dashboard' });
    await expect
        .element(dock.getByRole('button', { name: 'Overview' }))
        .toHaveTextContent('Overview');
    const balance = screen.getByRole('heading', { name: 'Family balances' }).element();
    const expenses = screen.getByRole('heading', { name: 'Recent expenses' }).element();
    const history = screen.getByRole('heading', { name: 'Expense history' }).element();
    expect(balance.getBoundingClientRect().top).toBeLessThan(history.getBoundingClientRect().top);
    expect(expenses.getBoundingClientRect().top).toBeLessThan(history.getBoundingClientRect().top);
});
