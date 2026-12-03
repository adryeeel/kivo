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

test('loads every allowed dashboard route and rejects unknown destinations', async () => {
    const common = { '/expenses': 'Expenses', '/insights': 'Insights' };
    const destinations = {
        family: { '': 'Family overview', ...common, '/goals': 'Goals', '/balances': 'Balances' },
        personal: {
            '': 'Personal overview',
            ...common,
            '/debts': 'Debts',
            '/budget': 'Budget',
            '/income': 'Income & taxes',
        },
    };

    await withPage(async (page) => {
        await page.goto('/dashboard');
        await page.waitForURL('/dashboard/family');

        for (const [hub, views] of Object.entries(destinations)) {
            for (const [path, title] of Object.entries(views)) {
                const response = await page.goto(`/dashboard/${hub}${path}`);
                assert.equal(response.status(), 200);
                await page.getByRole('heading', { level: 1, name: title }).waitFor();
                const nav = page.getByRole('navigation', {
                    name: new RegExp(`^${hub} dashboard$`, 'i'),
                });
                assert.equal(await nav.locator('a[aria-current="page"]').count(), 1);
            }
        }

        for (const path of ['missing', 'family/budget', 'personal/goals', 'family/unknown']) {
            const response = await page.goto(`/dashboard/${path}`);
            assert.equal(response.status(), 404, path);
        }
    });
});

test('normalizes direct filters and restores category drilldowns on reload and history navigation', async () => {
    await withPage(async (page) => {
        await page.goto('/dashboard/family/expenses?month=2026-11&category=invalid&search=text');
        await page.waitForURL('/dashboard/family/expenses');

        await page.goto('/dashboard/family/insights?month=2026-10');
        const drilldown = page.getByRole('link', { name: 'Explore Home expenses' });
        await drilldown.click();
        await page.waitForURL('/dashboard/family/expenses?month=2026-10&category=Home');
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
        await page.waitForURL('/dashboard/family/insights?month=2026-10');
        await page.goForward();
        await page.waitForURL('/dashboard/family/expenses?month=2026-10&category=Home');
        await page.getByRole('heading', { name: 'Matching expenses' }).waitFor();
    });
});

test('switches spaces from the mobile drawer and restores focus on dismissal', async () => {
    await withPage(
        async (page) => {
            await page.goto('/dashboard/family/expenses?month=2026-10');
            const trigger = page.getByRole('button', { name: 'Open sidebar' });
            const drawer = page.getByRole('dialog', { name: 'Sidebar' });
            await trigger.click();
            await drawer.getByRole('button', { name: 'Switch space: Family' }).click();
            await page.getByRole('menuitemradio', { exact: true, name: 'Personal' }).click();
            await page.waitForURL('/dashboard/personal');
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

test('keeps sample edits across in-app routes and resets them on hard reload', async () => {
    await withPage(async (page) => {
        await page.goto('/dashboard/personal');
        await page.getByRole('button', { exact: true, name: 'Add expense' }).click();
        const dialog = page.getByRole('dialog');
        await dialog.getByLabel('What was it for?').fill('Route smoke expense');
        await dialog.getByLabel('Amount (EUR)').fill('12.34');
        await dialog.getByRole('button', { name: 'Add sample expense' }).click();
        await page.waitForURL('/dashboard/personal/expenses');

        const nav = page.getByRole('navigation', { name: 'Personal dashboard' });
        await nav.getByRole('link', { exact: true, name: 'Budget' }).click();
        await page.waitForURL('/dashboard/personal/budget');
        await nav.getByRole('link', { exact: true, name: 'Expenses' }).click();
        const receipt = page.getByRole('button', { name: 'View Route smoke expense' });
        await receipt.waitFor();
        await page.reload();
        await page.getByRole('heading', { name: 'Personal expenses' }).waitFor();
        assert.equal(await receipt.count(), 0);
    });
});
