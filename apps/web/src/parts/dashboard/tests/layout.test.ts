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

it.for([390, 1440])('aligns the dashboard controls and date field at %s px', async (width) => {
    await setViewport(width, 844);
    const screen = await renderDashboard();
    const month = screen.getByRole('combobox', { name: 'Select month' });
    const add = screen.getByRole('button', { exact: true, name: 'Add expense' });

    expect(month.element().getBoundingClientRect().height).toBe(36);
    expect(add.element().getBoundingClientRect().height).toBe(36);
    await add.click();

    const dialog = page.getByRole('dialog', { name: 'Add a shared expense' });
    const date = dialog.getByLabelText('Date', { exact: true }).element();
    const field = date.closest('[data-slot="input-group"]')!;
    const calendar = dialog.getByRole('button', { name: 'Choose expense date' });
    await expect.poll(() => field.getBoundingClientRect().height).toBe(36);
    expect(calendar.element().getBoundingClientRect().height).toBe(36);
    await calendar.click();
    await expect.element(page.getByRole('dialog', { name: 'Choose expense date' })).toBeVisible();
});

it('keeps navigation usable with enlarged text on a narrow screen', async () => {
    await setViewport(320, 844);
    enlargeText();
    const screen = await renderDashboard();

    expect(document.documentElement.scrollWidth).toBe(320);
    const dock = screen.getByRole('navigation', { name: 'Mobile dashboard' });
    const expenses = dock.getByRole('button', { exact: true, name: 'Expenses' });
    await expenses.click();

    await expect.element(expenses).toHaveAttribute('aria-current', 'page');
    await expect.element(screen.getByRole('heading', { level: 1, name: 'Expenses' })).toBeVisible();
    await expect
        .element(screen.getByRole('heading', { name: 'Bills and spending' }))
        .not.toBeInTheDocument();
    expect(document.documentElement.scrollWidth).toBe(320);
});

it.for([390, 768, 1440])(
    'aligns sidebar labels and places the space selector above navigation at %s px',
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
        const nav = scope.getByRole('navigation', { name: 'Family dashboard' }).element();
        expect(space.element().getBoundingClientRect().bottom).toBeLessThan(
            nav.getBoundingClientRect().top,
        );
        await expect.element(scope.getByText('Dashboard', { exact: true })).toBeVisible();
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

it.for([390, 1440, 2195])('arranges family expenses for a %s px viewport', async (width) => {
    await setViewport(width, 900);
    const screen = await renderDashboard();
    const navigation = screen.getByRole('navigation', {
        name: width < 768 ? 'Mobile dashboard' : 'Family dashboard',
    });
    await navigation.getByRole('button', { exact: true, name: 'Expenses' }).click();

    const summary = screen
        .getByRole('heading', { name: 'Monthly summary' })
        .element()
        .closest('[data-slot="card"]')!
        .getBoundingClientRect();
    const bills = screen
        .getByRole('heading', { name: 'Recurring bills' })
        .element()
        .closest('[data-slot="card"]')!
        .getBoundingClientRect();
    const expenses = screen
        .getByRole('heading', { name: 'One-off expenses' })
        .element()
        .closest('[data-slot="card"]')!
        .getBoundingClientRect();
    const contributions = screen
        .getByRole('heading', { name: 'Home contributions' })
        .element()
        .closest('[data-slot="card"]')!
        .getBoundingClientRect();

    expect(expenses.left > bills.right).toBe(width >= 1280);
    expect(Math.abs(summary.top - expenses.top) < 1).toBe(width >= 1280);
    expect(expenses.width > bills.width).toBe(width >= 1280);
    expect(contributions.left).toBe(bills.left);
    expect(bills.top).toBeGreaterThan(summary.bottom);
    expect(expenses.top > bills.bottom).toBe(width < 1280);
    expect(contributions.top).toBeGreaterThan(width < 1280 ? expenses.bottom : bills.bottom);
    expect(document.documentElement.scrollWidth).toBe(width);
});
