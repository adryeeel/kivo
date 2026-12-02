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

it.for([320, 1440])('opens the space management sign-in dialog at %s px', async (width) => {
    await setViewport(width, 844);
    const screen = await renderDashboard();
    const mobile = width < 768;
    const sidebarToggle = screen.getByRole('button', { name: 'Open sidebar' });
    if (mobile) await sidebarToggle.click();
    const sidebar = page.getByRole('dialog', { name: 'Sidebar' });
    const switcher = (mobile ? sidebar : screen).getByRole('button', {
        name: 'Switch space: Family',
    });
    await switcher.click();
    await page.getByRole('menuitem', { name: 'Manage or create spaces' }).click();
    const dialog = page.getByRole('dialog', { name: 'Manage or create spaces' });
    await expect.element(dialog.getByText(/^Sign in to create a space/)).toBeVisible();
    await expect
        .element(dialog.getByRole('heading', { name: 'Welcome home.' }))
        .not.toBeInTheDocument();
    await expect.element(dialog.getByLabelText('Email address')).toHaveFocus();
    await expect.element(sidebar).not.toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await expect.element(dialog).not.toBeInTheDocument();
    await expect.element(mobile ? sidebarToggle : switcher).toHaveFocus();
});

it('opens the existing sign-in form from Account without repeating Settings', async () => {
    const screen = await renderDashboard();
    const account = screen.getByRole('button', { name: 'Account menu for Alex' });
    await account.click();
    const menu = page.getByRole('menu', { name: 'Account menu for Alex' });

    await expect.element(menu.getByText('Alex', { exact: true })).toBeVisible();
    await expect.element(menu.getByRole('menuitem', { name: 'Settings' })).not.toBeInTheDocument();
    await menu.getByRole('menuitem', { exact: true, name: 'Account' }).click();
    const dialog = page.getByRole('dialog', { exact: true, name: 'Sign in' });

    await expect.element(dialog.getByRole('form', { name: 'Sign in' })).toBeVisible();
    await expect.element(dialog.getByLabelText('Email address')).toHaveFocus();
    await expect.element(dialog.getByLabelText('Password', { exact: true })).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(dialog).not.toBeInTheDocument();
    await expect.element(account).toHaveFocus();
});

it('keeps password recovery inside the sign-in dialog and restores its trigger', async () => {
    const screen = await renderDashboard();
    await screen.getByRole('button', { name: 'Account menu for Alex' }).click();
    await page.getByRole('menuitem', { exact: true, name: 'Account' }).click();
    const signIn = page.getByRole('dialog', { exact: true, name: 'Sign in' });
    const recovery = signIn.getByRole('button', { name: 'Forgot password?' });
    await recovery.click();

    const dialog = page.getByRole('dialog', { name: 'Password recovery' });
    await expect.element(dialog).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(dialog).not.toBeInTheDocument();
    await expect.element(recovery).toHaveFocus();
});

it('collapses and expands the desktop sidebar from the breadcrumb toolbar without changing the view', async () => {
    await setViewport(1440, 900);
    const screen = await renderDashboard();
    const navigation = screen.getByRole('navigation', { exact: true, name: 'Family dashboard' });
    const expenses = navigation.getByRole('button', { exact: true, name: 'Expenses' });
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
    await navigation.getByRole('button', { exact: true, name: 'Goals' }).click();
    await expect.element(screen.getByRole('heading', { level: 1, name: 'Goals' })).toBeVisible();
    await screen.getByRole('button', { name: 'Expand sidebar' }).click();
    await expect.poll(() => getComputedStyle(wordmark.element()).opacity).toBe('1');
    await expect
        .element(navigation.getByRole('button', { exact: true, name: 'Goals' }))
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
    await settings.getByRole('button', { name: /^Appearance:/ }).click();
    await page.getByRole('menuitemradio', { exact: true, name: 'Dark' }).click();
    await expect.element(settings.getByRole('button', { name: 'Appearance: Dark' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect.element(settings).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();

    await trigger.click();
    await expect
        .element(
            page
                .getByRole('dialog', { name: 'Settings' })
                .getByRole('button', { name: 'Appearance: Dark' }),
        )
        .toBeVisible();
});

it.for(['settings', 'account'] as const)(
    'opens %s from the mobile drawer without leaving focus in a hidden sidebar',
    async (panel) => {
        await setViewport(320, 844);
        enlargeText();
        const screen = await renderDashboard();
        const trigger = screen.getByRole('button', { name: 'Open sidebar' });
        await trigger.click();
        const sidebar = page.getByRole('dialog', { name: 'Sidebar' });

        if (panel === 'settings') {
            await sidebar.getByRole('button', { exact: true, name: 'Settings' }).click();
        } else {
            await sidebar.getByRole('button', { name: 'Account menu for Alex' }).click();
            await page.getByRole('menuitem', { exact: true, name: 'Account' }).click();
        }
        const dialog = page.getByRole('dialog', {
            name: panel === 'settings' ? 'Settings' : 'Sign in',
        });
        await expect.element(dialog).toBeVisible();
        await expect.element(sidebar).not.toBeInTheDocument();
        expect(dialog.element().scrollWidth).toBeLessThanOrEqual(dialog.element().clientWidth);
        await userEvent.keyboard('{Escape}');
        await expect.element(dialog).not.toBeInTheDocument();
        await expect.element(trigger).toHaveFocus();
    },
);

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
            .element(menu.getByRole('menuitem', { exact: true, name: 'Account' }))
            .toBeVisible();
    },
);
