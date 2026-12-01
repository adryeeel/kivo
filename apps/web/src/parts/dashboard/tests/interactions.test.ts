import { it, expect } from 'vitest';
import { page } from 'vitest/browser';

import { renderDashboard } from './utils/page';

it('offers Add expense only in Overview and Expenses', async () => {
    const screen = await renderDashboard();
    const navigation = screen.getByRole('navigation', { name: 'Family dashboard' });
    const addExpense = screen.getByRole('button', { exact: true, name: 'Add expense' });

    await expect.element(addExpense).toBeVisible();

    for (const view of ['Balances', 'Goals', 'Insights']) {
        await navigation.getByRole('button', { name: view, exact: true }).click();
        await expect.element(screen.getByRole('heading', { level: 1, name: view })).toBeVisible();
        await expect.element(addExpense).not.toBeInTheDocument();
    }

    await navigation.getByRole('button', { exact: true, name: 'Expenses' }).click();
    await expect.element(addExpense).toBeVisible();
});

it('changes monthly spending without changing all-time balances', async () => {
    const screen = await renderDashboard();

    await screen.getByRole('combobox', { name: 'Select month' }).click();
    await page.getByRole('option', { name: 'October 2026' }).click();

    await expect
        .element(
            screen
                .getByRole('region', { name: 'Monthly spending' })
                .getByText('€1,355', { exact: true }),
        )
        .toBeVisible();
    await expect.element(screen.getByText('€60', { exact: true }).first()).toBeVisible();
});

it('adds an expense with cent-exact shares and updates the visible ledger', async () => {
    const screen = await renderDashboard();

    await screen.getByRole('button', { exact: true, name: 'Add expense' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabelText('What was it for?').fill('Coffee for everyone');
    await dialog.getByLabelText('Amount (EUR)').fill('10.00');

    await expect.element(dialog.getByText('€3.34', { exact: true })).toBeVisible();
    expect(dialog.getByText('€3.33', { exact: true }).elements()).toHaveLength(2);

    await dialog.getByRole('button', { name: 'Add sample expense' }).click();

    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await expect.element(screen.getByRole('heading', { level: 1, name: 'Expenses' })).toBeVisible();
    await screen.getByRole('button', { name: /Coffee for everyone/ }).click();

    await expect.element(page.getByRole('dialog')).toMatchTextContent('€10');
    await expect
        .element(page.getByRole('dialog').getByText('€3.34', { exact: true }))
        .toBeVisible();
});

it('drills into a category and supports a recoverable empty search', async () => {
    const screen = await renderDashboard();

    await screen.getByRole('button', { exact: true, name: 'Groceries €154 12%' }).click();

    await expect
        .element(screen.getByRole('combobox', { name: 'Filter by category' }))
        .toMatchTextContent('Groceries');
    await expect.element(screen.getByRole('button', { name: /The weekly shop/ })).toBeVisible();
    await expect
        .element(screen.getByRole('button', { name: /Metro top-ups/ }))
        .not.toBeInTheDocument();

    await screen.getByRole('textbox', { name: 'Search expenses' }).fill('no matching expense');

    await expect.element(screen.getByText('No expenses found')).toBeVisible();
    await screen.getByRole('button', { name: 'Clear filters' }).click();

    await expect.element(screen.getByRole('button', { name: /Metro top-ups/ })).toBeVisible();
});

it('marks a contribution as saved without turning it into an expense', async () => {
    const screen = await renderDashboard();

    await screen
        .getByRole('navigation', { exact: true, name: 'Family dashboard' })
        .getByRole('button', { exact: true, name: 'Goals' })
        .click();
    await screen.getByRole('button', { name: 'Mark as saved for A summer together' }).click();
    await page.getByRole('dialog').getByLabelText('Amount (EUR)').fill('60');
    await page.getByRole('button', { name: 'Mark sample amount as saved' }).click();

    await expect.element(screen.getByText('€800', { exact: false }).first()).toBeVisible();
    await screen
        .getByRole('navigation', { exact: true, name: 'Family dashboard' })
        .getByRole('button', { exact: true, name: 'Overview' })
        .click();

    await expect
        .element(
            screen
                .getByRole('region', { name: 'Monthly spending' })
                .getByText('€1,280', { exact: true }),
        )
        .toBeVisible();
    await expect.element(screen.getByText('€60', { exact: true }).first()).toBeVisible();
});

it('creates a family goal from the Goals toolbar after validating the target', async () => {
    const screen = await renderDashboard();
    const navigation = screen.getByRole('navigation', { name: 'Family dashboard' });
    const addGoal = screen.getByRole('button', { exact: true, name: 'Add goal' });
    await expect.element(addGoal).not.toBeInTheDocument();
    await navigation.getByRole('button', { exact: true, name: 'Goals' }).click();
    await addGoal.click();

    const dialog = page.getByRole('dialog', { name: 'Add goal' });
    const target = dialog.getByLabelText('Target amount (EUR)');
    const create = dialog.getByRole('button', { name: 'Create goal' });
    await expect.element(dialog.getByLabelText('Goal name')).toHaveFocus();
    await dialog.getByLabelText('Goal name').fill('Weekend away');
    await target.fill('0');
    await create.click();
    await expect.element(dialog.getByRole('alert')).toMatchTextContent('Enter an amount');

    await target.fill('150.50');
    await create.click();
    await expect.element(dialog).not.toBeInTheDocument();
    await expect.element(addGoal).toHaveFocus();
    await expect.element(screen.getByRole('heading', { name: 'Weekend away' })).toBeVisible();
    await expect.element(screen.getByText('€150.50 to go', { exact: true })).toBeVisible();
});
