import { page, userEvent } from 'vitest/browser';
import { it, expect, onTestFinished } from 'vitest';

import { setViewport, enlargeText } from '@/tests/helpers/browser';

import { renderDashboard } from './utils/page';

it('switches spaces with the keyboard and marks the current space in the menu', async () => {
    const screen = await renderDashboard();
    const trigger = screen.getByRole('button', { name: 'Switch space: Family' });
    trigger.element().focus();
    await userEvent.keyboard('{ArrowDown}');

    await expect
        .element(page.getByRole('menuitemradio', { exact: true, name: 'Family' }))
        .toHaveAttribute('aria-checked', 'true');
    await expect
        .element(page.getByRole('menuitemradio', { exact: true, name: 'Family' }))
        .toHaveFocus();
    await userEvent.keyboard('{ArrowDown}{Enter}');

    const personal = screen.getByRole('button', { name: 'Switch space: Personal' });
    await expect.element(personal).toHaveFocus();
    await expect.element(screen.getByRole('heading', { name: 'Personal overview' })).toBeVisible();
    await personal.click();
    await expect
        .element(page.getByRole('menuitemradio', { exact: true, name: 'Personal' }))
        .toHaveAttribute('aria-checked', 'true');
    await userEvent.keyboard('{Escape}');
});

it.for([320, 1440])('offers a login link for space management at %s px', async (width) => {
    await setViewport(width, 844);
    const screen = await renderDashboard();
    const mobile = width < 768;
    if (mobile) await screen.getByRole('button', { name: 'Open sidebar' }).click();
    const sidebar = page.getByRole('dialog', { name: 'Sidebar' });
    const switcher = (mobile ? sidebar : screen).getByRole('button', {
        name: 'Switch space: Family',
    });
    await switcher.click();
    await page.getByRole('menuitem', { name: 'Manage or create spaces' }).click();
    const prompt = page.getByRole('dialog', { name: 'Manage or create spaces' });
    const signIn = prompt.getByRole('link', { name: 'Go to sign in' });
    await expect.element(prompt.getByText(/^Sign in to create a space/)).toBeVisible();
    await expect.element(signIn).toHaveAttribute('href', '/signin');
    await expect.element(signIn).toHaveFocus();
    await expect.element(prompt.getByRole('textbox')).not.toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await expect.element(prompt).not.toBeInTheDocument();
    await expect.element(switcher).toHaveFocus();
});

it('links directly to sign-in from the profile menu', async () => {
    const screen = await renderDashboard();
    const account = screen.getByRole('button', { name: 'Account menu for Alex' });
    await account.click();
    const menu = page.getByRole('menu', { name: 'Account menu for Alex' });
    await expect.element(menu.getByText('Alex', { exact: true })).toBeVisible();
    await expect
        .element(menu.getByRole('menuitem', { exact: true, name: 'Sign in' }))
        .toHaveAttribute('href', '/signin');
    await userEvent.keyboard('{Escape}');
    await expect.element(menu).not.toBeInTheDocument();
    await expect.element(account).toHaveFocus();
});

it('collapses and expands the desktop sidebar from the breadcrumb toolbar without changing the view', async () => {
    await setViewport(1440, 900);
    const screen = await renderDashboard();
    const navigation = screen.getByRole('navigation', { exact: true, name: 'Family dashboard' });
    const expenses = navigation.getByRole('link', { exact: true, name: 'Expenses' });
    const brand = screen.getByRole('link', { name: 'Kivo home' });
    const wordmark = brand.getByText('kivo');
    const inset = screen.getByRole('main').element();
    await expenses.click();
    const previousLeft = inset.getBoundingClientRect().left;
    const previousRowTop = expenses.element().getBoundingClientRect().top;
    await screen.getByRole('button', { name: 'Collapse sidebar' }).click();

    await expect.element(navigation).toBeVisible();
    await expect.poll(() => getComputedStyle(wordmark.element()).opacity).toBe('0');
    await expect.element(brand.element().querySelector('img')!).toBeVisible();
    await expect.element(screen.getByRole('heading', { level: 1, name: 'Expenses' })).toBeVisible();
    expect(inset.getBoundingClientRect().left).toBeLessThan(previousLeft);
    expect(expenses.element().getBoundingClientRect().top).toBe(previousRowTop);
    await userEvent.hover(expenses);
    await expect
        .poll(() => {
            const tooltip = document.querySelector('[data-slot="tooltip-content"]');
            return tooltip?.checkVisibility() ? tooltip.textContent : null;
        })
        .toBe('Expenses');
    await userEvent.hover(brand);
    await expect.element(page.getByText('Kivo home', { exact: true })).toBeVisible();
    await screen.getByRole('button', { name: 'Switch space: Family' }).click();
    await expect
        .element(page.getByRole('menuitemradio', { exact: true, name: 'Family' }))
        .toBeVisible();
    await userEvent.keyboard('{Escape}');
    await navigation.getByRole('link', { exact: true, name: 'Goals' }).click();
    await expect.element(screen.getByRole('heading', { level: 1, name: 'Goals' })).toBeVisible();
    await screen.getByRole('button', { name: 'Expand sidebar' }).click();
    await expect.poll(() => getComputedStyle(wordmark.element()).opacity).toBe('1');
    await expect
        .element(navigation.getByRole('link', { exact: true, name: 'Goals' }))
        .toHaveAttribute('aria-current', 'page');
});

it('keeps appearance changes available through Settings', async () => {
    const previousTheme = localStorage.getItem('theme');
    const previousClass = document.documentElement.className;

    onTestFinished(() => {
        if (previousTheme === null) localStorage.removeItem('theme');
        else localStorage.setItem('theme', previousTheme);
        document.documentElement.className = previousClass;
    });

    const screen = await renderDashboard();
    const trigger = screen.getByRole('button', { exact: true, name: 'Settings' });
    await trigger.click();
    const settings = page.getByRole('dialog', { name: 'Settings' });

    await expect.element(settings.getByText('EUR', { exact: true })).toBeVisible();
    const language = settings.getByRole('combobox', { name: 'Language' });
    await expect.element(language).toMatchTextContent(/English/);
    await language.click();
    await page.getByRole('option', { exact: true, name: 'Português' }).click();
    await expect.element(language).toMatchTextContent(/Português/);
    await expect.element(settings.getByRole('heading', { name: 'Settings' })).toBeVisible();
    const appearance = settings.getByRole('combobox', { name: 'Appearance' });
    expect(appearance.element().getBoundingClientRect().width).toBe(
        language.element().getBoundingClientRect().width,
    );
    await appearance.click();
    await page.getByRole('option', { exact: true, name: 'Dark' }).click();
    await expect.element(appearance).toMatchTextContent(/Dark/);
    await expect.element(appearance).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect.element(settings).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();

    await trigger.click();
    await expect.element(appearance).toMatchTextContent(/Dark/);
});

it('keeps the mobile drawer open while showing Settings', async () => {
    await setViewport(320, 844);
    enlargeText();
    const screen = await renderDashboard();
    const toggle = screen.getByRole('button', { name: 'Open sidebar' });
    await toggle.click();
    const sidebar = page.getByRole('dialog', { exact: true, name: 'Sidebar' });
    const drawer = sidebar.element();
    const opener = sidebar.getByRole('button', { exact: true, name: 'Settings' });
    const openerElement = opener.element();
    await opener.click();
    const panel = page.getByRole('dialog', { exact: true, name: 'Settings' });
    await expect.element(panel).toBeVisible();
    expect(drawer.checkVisibility()).toBe(true);
    const backdrop = document.querySelector('[data-slot="dialog-overlay"][data-open]');
    expect(backdrop && getComputedStyle(backdrop).backdropFilter !== 'none').toBe(true);
    expect(panel.element().scrollWidth).toBeLessThanOrEqual(panel.element().clientWidth);
    await userEvent.keyboard('{Escape}');
    await expect.element(panel).not.toBeInTheDocument();
    await expect.element(sidebar).toBeVisible();
    await expect.element(openerElement).toHaveFocus();
});

it.for([false, true])(
    'keeps the account menu inside a phone viewport (enlarged text: %s)',
    async (enlarged) => {
        await setViewport(320, 844);
        if (enlarged) enlargeText();
        const screen = await renderDashboard();
        await screen.getByRole('button', { name: 'Open sidebar' }).click();
        const sidebar = page.getByRole('dialog', { name: 'Sidebar' });
        await sidebar.getByRole('button', { name: 'Account menu for Alex' }).click();
        const menu = page.getByRole('menu', { name: 'Account menu for Alex' });

        await expect.element(menu).toBeVisible();
        await expect
            .poll(() => menu.element().getBoundingClientRect().right)
            .toBeLessThanOrEqual(320);
        await expect
            .poll(() => menu.element().getBoundingClientRect().left)
            .toBeGreaterThanOrEqual(0);
        await expect
            .element(menu.getByRole('menuitem', { exact: true, name: 'Sign in' }))
            .toBeVisible();
    },
);

it('switches directly between the two spaces without opening a menu', async () => {
    const screen = await renderDashboard();
    const personal = screen.getByRole('button', { name: 'Open Personal space' });
    personal.element().focus();
    await userEvent.keyboard('{Enter}');
    await expect.element(screen.getByRole('heading', { name: 'Personal overview' })).toBeVisible();
    await expect
        .element(screen.getByRole('button', { name: 'Switch space: Personal' }))
        .toHaveFocus();
    await screen.getByRole('button', { name: 'Open Family space' }).click();
    await expect.element(screen.getByRole('heading', { name: 'Family overview' })).toBeVisible();
});
