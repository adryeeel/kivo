import { it, expect } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { mockDashboard } from '@dashboard/preview/mock-data';

import { setViewport } from '@/tests/helpers/browser';

import { renderBalances } from './utils/page';

it('shows amounts owed and opens the expanded view on request', async () => {
    const screen = await renderBalances(mockDashboard, false);

    await expect.element(screen.getByText('Alex (you)', { exact: true })).toBeVisible();
    await expect.element(screen.getByText('€60', { exact: true }).first()).toBeVisible();
    await expect
        .element(screen.getByRole('link', { name: 'View balances' }))
        .toHaveAttribute('href', '/family/balances');
});

it('shows settled members and explains the expanded balance calculation', async () => {
    await setViewport(320, 844);
    const screen = await renderBalances({ ...mockDashboard, expenses: [], settlements: [] }, true);

    expect(screen.getByText('Settled up', { exact: true }).elements()).toHaveLength(3);
    expect(screen.getByText('€0', { exact: true }).elements()).toHaveLength(3);
    await expect
        .element(page.getByText(/Shared expenses and confirmed payments/))
        .not.toBeInTheDocument();
    const info = screen.getByRole('button', { name: 'About family balances' });
    await info.click();
    const popup = page.getByRole('dialog', { name: 'About family balances' });
    await expect.element(popup).toMatchTextContent('Shared expenses and confirmed payments');
    await userEvent.keyboard('{Escape}');
    await expect.element(info).toHaveFocus();
    await expect
        .element(screen.getByRole('link', { name: 'View balances' }))
        .not.toBeInTheDocument();
});

it('explains who pays whom and keeps suggestions separate from confirmed payments', async () => {
    const screen = await renderBalances(mockDashboard, true);
    await expect.element(screen.getByText('You’re owed')).toBeVisible();
    await expect.element(screen.getByText('From Ana')).toBeVisible();
    const trigger = screen.getByRole('button', { name: 'View repayment plan' });
    await trigger.click();
    const plan = page.getByRole('dialog', { name: 'Repayment plan' });
    await expect.element(plan).toMatchTextContent(/Ana pays Alex.*€60/);
    await userEvent.keyboard('{Escape}');
    await expect.element(trigger).toHaveFocus();

    const activity = screen.getByRole('region', { name: 'Balance activity' });
    const payments = activity.getByRole('button', { name: /Repayments/ });
    await payments.click();
    await expect.element(payments).toHaveAttribute('aria-pressed', 'true');
    const history = activity.getByRole('region', { name: 'Confirmed repayments' });
    await expect.element(history).toMatchTextContent(/Ana paid Alex.*€212.66/);
    expect(history.getByRole('listitem').elements()).toHaveLength(6);
    await expect.element(activity.getByText('The weekly shop')).not.toBeInTheDocument();
});

it('shows how each shared expense affects your balance and expands its participants', async () => {
    const screen = await renderBalances(mockDashboard, true);
    const activity = screen.getByRole('region', { name: 'Balance activity' });
    const expense = activity.getByRole('button', { name: /The weekly shop/ });
    await expect.element(expense).toMatchTextContent('−€30');
    await expect
        .element(activity.getByRole('button', { name: /Electricity/ }))
        .toMatchTextContent('+€56');
    await expect.element(expense).toHaveAttribute('aria-expanded', 'false');
    expense.element().focus();
    await userEvent.keyboard('{Enter}');
    await expect
        .element(activity.getByText('Your share reduced your balance by €30.'))
        .toBeVisible();
    await expect.element(expense).toHaveAttribute('aria-expanded', 'true');
    const next = activity.getByRole('button', { name: /Paid by/ }).nth(1);
    await next.click();
    await expect.element(expense).toHaveAttribute('aria-expanded', 'false');
    await expect.element(next).toHaveAttribute('aria-expanded', 'true');
    await activity.getByRole('button', { name: 'Show all 16 expenses' }).click();
    await expect.element(activity.getByText('September rent')).toBeVisible();
    await activity.getByRole('button', { name: 'Show fewer expenses' }).click();
    await expect.element(activity.getByText('September rent')).not.toBeInTheDocument();
});

it('shows the debt from the paying member’s perspective and opens an itemized calculation', async () => {
    await setViewport(320, 844);
    const screen = await renderBalances({ ...mockDashboard, currentMemberId: 'ana' }, true);
    await expect.element(screen.getByText('You owe')).toBeVisible();
    await expect.element(screen.getByText('To Alex')).toBeVisible();
    const member = screen.getByRole('button', { name: /^Ana / });
    await member.click();
    const detail = page.getByRole('dialog', { name: 'Your balance' });
    await expect.element(detail).toMatchTextContent(/Repayments sent.*\+€574.33/);
    await expect.element(detail).toMatchTextContent(/You owe.*€60/);
    await userEvent.keyboard('{Escape}');
    await expect.element(member).toHaveFocus();
});

it('keeps the family plan available when someone else owes money', async () => {
    const screen = await renderBalances({ ...mockDashboard, currentMemberId: 'leo' }, true);
    await expect.element(screen.getByText('You’re settled up')).toBeVisible();
    await expect.element(screen.getByRole('button', { name: 'View repayment plan' })).toBeVisible();
});
