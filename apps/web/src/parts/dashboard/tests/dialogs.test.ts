import { it, expect } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { setViewport, enlargeText } from '@/tests/helpers/browser';

import { renderDashboard } from './utils/page';
it.for([false, true])(
    'keeps help blurred and compact from the mobile sidebar (enlarged text: %s)',
    async (enlarged) => {
        await setViewport(enlarged ? 320 : 390, 844);
        if (enlarged) enlargeText();
        const screen = await renderDashboard();
        const trigger = screen.getByRole('banner').getByRole('button', { name: 'Open sidebar' });

        await trigger.click();
        const sidebar = page.getByRole('dialog', { name: 'Sidebar' });
        const help = sidebar.getByRole('button', { name: 'Help & preview' });
        await help.click();
        const dialog = page.getByRole('dialog', { name: 'About this preview' });
        await expect.element(dialog).toBeVisible();
        const backdrop = document.querySelector('[data-slot="dialog-overlay"]');
        expect(backdrop).not.toBeNull();
        expect(getComputedStyle(backdrop!).backdropFilter).toMatch(/blur\([1-9]/);
        const popup = dialog.element();
        const close = dialog
            .getByRole('button', { exact: true, name: 'Close' })
            .element()
            .getBoundingClientRect();
        const title = document.createRange();
        title.selectNodeContents(popup.querySelector('[data-slot="dialog-title"]')!);
        expect(title.getBoundingClientRect().right).toBeLessThanOrEqual(close.left);
        expect(
            popup.querySelector('[data-slot="dialog-description"]')!.getBoundingClientRect().top,
        ).toBeGreaterThanOrEqual(close.bottom);
        expect(popup.scrollWidth).toBeLessThanOrEqual(popup.clientWidth);
        await userEvent.keyboard('{Escape}');
        await expect.element(dialog).not.toBeInTheDocument();
        await expect.element(sidebar).toBeVisible();
        await expect.element(help).toHaveFocus();
    },
);
