import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { test, after, before } from 'node:test';

const baseURL = process.env.KIVO_TEST_URL ?? 'http://127.0.0.1:3000';
let browser;

before(async () => {
    browser = await chromium.launch({ channel: 'chromium' });
});

after(async () => {
    await browser?.close();
});

async function withPage(run, options) {
    const page = await browser.newPage({ baseURL, ...options });
    try {
        await run(page);
    } finally {
        await page.close();
    }
}

void test('loads every allowed dashboard route and rejects unknown destinations', async () => {
    const common = { '/expenses': 'Expenses', '/insights': 'Insights' };
    const destinations = {
        family: { '': 'Family overview', ...common, '/goals': 'Goals', '/balances': 'Balances' },
        personal: {
            '': 'Personal overview',
            ...common,
            '/debts': 'Debts',
            '/savings': 'Savings',
            '/income': 'Income & taxes',
        },
    };

    await withPage(async (page) => {
        for (const [hub, views] of Object.entries(destinations)) {
            for (const [path, title] of Object.entries(views)) {
                const response = await page.goto(`/${hub}${path}`);
                assert.equal(response.status(), 200);
                await page.getByRole('heading', { level: 1, name: title }).waitFor();
                const nav = page.getByRole('navigation', {
                    name: new RegExp(`^${hub} dashboard$`, 'i'),
                });
                assert.equal(await nav.locator('a[aria-current="page"]').count(), 1);
            }
        }

        await page.goto('/personal/budget?month=2026-10');
        await page.waitForURL('/personal/expenses?month=2026-10');

        for (const path of [
            'missing',
            'family/budget',
            'personal/goals',
            'family/unknown',
            'dashboard',
            'dashboard/family',
            'dashboard/personal/expenses',
        ]) {
            const response = await page.goto(`/${path}`);
            assert.equal(response.status(), 404, path);
        }
    });
});

void test('normalizes direct filters and restores category drilldowns on reload and history navigation', async () => {
    await withPage(async (page) => {
        await page.goto('/family/expenses?month=2026-11&category=invalid&search=text');
        await page.waitForURL('/family/expenses');

        await page.goto('/family/insights?month=2026-10');
        const drilldown = page.getByRole('link', { name: 'Explore Home expenses' });
        await drilldown.click();
        await page.waitForURL('/family/expenses?month=2026-10&category=Home');
        await page.getByRole('heading', { name: 'Matching expenses' }).waitFor();
        await page.getByRole('button', { exact: true, name: 'View October rent' }).waitFor();
        await page.getByRole('textbox', { name: /search expenses/i }).fill('local search');
        assert.equal(new URL(page.url()).searchParams.size, 2);

        await page.reload();
        assert.equal(
            await page.getByRole('textbox', { name: /search expenses/i }).inputValue(),
            '',
        );
        await page.goBack();
        await page.waitForURL('/family/insights?month=2026-10');
        await page.goForward();
        await page.waitForURL('/family/expenses?month=2026-10&category=Home');
        await page.getByRole('heading', { name: 'Matching expenses' }).waitFor();
    });
});

void test('switches spaces from the mobile drawer and restores focus on dismissal', async () => {
    await withPage(
        async (page) => {
            await page.goto('/family/expenses?month=2026-10');
            const trigger = page.getByRole('button', { name: 'Open sidebar' });
            const drawer = page.getByRole('dialog', { name: 'Sidebar' });
            await trigger.click();
            await drawer.getByRole('button', { name: 'Switch space: Family' }).click();
            await page.getByRole('menuitemradio', { exact: true, name: 'Personal' }).click();
            await page.waitForURL('/personal');
            await drawer.waitFor({ state: 'hidden' });
            await page.getByRole('heading', { level: 1, name: 'Personal overview' }).waitFor();
            assert.equal(
                await trigger.evaluate((element) => element === document.activeElement),
                true,
            );
        },
        { viewport: { width: 390, height: 844 } },
    );
});

void test('keeps sample edits across in-app routes and resets them on hard reload', async () => {
    await withPage(async (page) => {
        await page.goto('/personal');
        await page.getByRole('button', { exact: true, name: 'Add expense' }).click();
        const dialog = page.getByRole('dialog');
        await dialog.getByLabel('What was it for?').fill('Route smoke expense');
        await dialog.getByLabel('Amount (EUR)').fill('12.34');
        await dialog.getByRole('button', { name: 'Add sample expense' }).click();
        await page.waitForURL('/personal/expenses');

        const nav = page.getByRole('navigation', { name: 'Personal dashboard' });
        await nav.getByRole('link', { exact: true, name: 'Savings' }).click();
        await page.waitForURL('/personal/savings');
        await nav.getByRole('link', { exact: true, name: 'Expenses' }).click();
        await page.waitForURL('/personal/expenses');
        const receipt = page.getByRole('button', { name: 'View Route smoke expense' });
        await receipt.waitFor();
        await page.getByRole('button', { name: 'Switch space: Personal' }).click();
        await page.getByRole('menuitemradio', { exact: true, name: 'Family' }).click();
        await page.waitForURL('/family');
        await page.getByRole('button', { name: 'Switch space: Family' }).click();
        await page.getByRole('menuitemradio', { exact: true, name: 'Personal' }).click();
        await page.waitForURL('/personal');
        await nav.getByRole('link', { exact: true, name: 'Expenses' }).click();
        await page.waitForURL('/personal/expenses');
        await receipt.waitFor();
        await page.reload();
        await page.getByRole('heading', { level: 1, exact: true, name: 'Expenses' }).waitFor();
        assert.equal(await receipt.count(), 0);
    });
});

void test('opens the payment review from notifications on its own route', async () => {
    await withPage(async (page) => {
        await page.clock.setFixedTime(new Date('2026-12-15T12:00:00Z'));
        await page.goto('/personal');

        // The server may render a different month before the fixed browser clock takes effect.
        await page
            .getByRole('button', { name: /Payment due. Review debt payments for December 2026/ })
            .waitFor();
        const notifications = page.getByRole('button', { name: /Notifications, .* pending/ });
        await notifications.click();
        await page
            .getByRole('dialog', { name: 'Notifications' })
            .getByRole('button', { name: /Review debt payments/ })
            .click();
        await page.waitForURL('/personal/debts');
        const breakdown = page.getByRole('button', { name: 'Payment breakdown for December 2026' });
        await page.waitForFunction(
            () =>
                document.activeElement?.getAttribute('aria-label') ===
                'Payment breakdown for December 2026',
        );
        assert.equal(
            await breakdown.evaluate((element) => element === document.activeElement),
            true,
        );
    });
});
