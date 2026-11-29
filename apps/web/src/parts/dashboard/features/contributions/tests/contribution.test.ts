import { it, vi, expect } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { setViewport, enlargeText } from '@/tests/helpers/browser';

import { renderContributions } from './utils/page';

it('shows agreed family amounts and permits an agreed contribution of zero', async () => {
    const onChange = vi.fn<(amountMinor: number) => void>();
    const screen = await renderContributions(onChange);

    await expect.element(screen.getByText('€1,800', { exact: true })).toBeVisible();
    await screen.getByRole('button', { name: 'Change your contribution' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabelText('Your agreed contribution (EUR)').fill('0');
    await dialog.getByRole('button', { name: 'Share sample contribution' }).dblClick();

    expect(onChange).toHaveBeenCalledExactlyOnceWith(0);
    await expect.element(dialog).not.toBeInTheDocument();
});

it('keeps invalid contributions editable in a narrow dialog with enlarged text', async () => {
    await setViewport(320, 844);
    enlargeText();
    const onChange = vi.fn<(amountMinor: number) => void>();
    const screen = await renderContributions(onChange);
    await screen.getByRole('button', { name: 'Change your contribution' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabelText('Your agreed contribution (EUR)').fill('-5');
    await dialog.getByRole('button', { name: 'Share sample contribution' }).click();

    await expect.element(dialog.getByRole('alert')).toMatchTextContent('including 0 if agreed');
    expect(onChange).not.toHaveBeenCalled();
    const popup = dialog.element();
    expect(popup.scrollWidth).toBeLessThanOrEqual(popup.clientWidth);
});

it('reveals contribution context on hover and by keyboard without changing the agreement', async () => {
    const onChange = vi.fn<(amountMinor: number) => void>();
    const screen = await renderContributions(onChange);
    const trigger = screen.getByRole('button', { name: 'About home contributions' });
    await userEvent.hover(trigger);
    const popup = page.getByRole('dialog', { name: 'About home contributions' });

    await expect.element(popup).toBeVisible();
    await expect.element(popup).toMatchTextContent('Agreed amounts, not payments.');
    await expect.element(popup).toMatchTextContent('Matches the €1,800 household budget.');
    await userEvent.keyboard('{Escape}');
    await expect.element(popup).not.toBeInTheDocument();

    await userEvent.hover(document.body, { position: { x: 0, y: 0 } });
    trigger.element().focus();
    await userEvent.keyboard('{Enter}');
    await expect.element(popup).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect.element(trigger).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();
});

it.for([false, true])(
    'keeps tapped contribution context inside a phone viewport (enlarged text: %s)',
    async (enlarged) => {
        await setViewport(320, 844);
        if (enlarged) enlargeText();
        const screen = await renderContributions(vi.fn());
        const trigger = screen.getByRole('button', { name: 'About home contributions' });
        await trigger.click();
        const popup = page.getByRole('dialog', { name: 'About home contributions' });

        await expect.element(popup).toBeVisible();
        await expect
            .poll(() => popup.element().getBoundingClientRect().left)
            .toBeGreaterThanOrEqual(0);
        await expect
            .poll(() => popup.element().getBoundingClientRect().right)
            .toBeLessThanOrEqual(320);
        expect(popup.element().scrollWidth).toBeLessThanOrEqual(popup.element().clientWidth);
        await expect
            .element(popup)
            .toMatchTextContent('Expenses you pay still count toward balances.');
        await userEvent.keyboard('{Escape}');
        await expect.element(trigger).toHaveFocus();
    },
);
