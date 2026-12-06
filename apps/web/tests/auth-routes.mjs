import { test } from 'node:test';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const baseURL = process.env.KIVO_TEST_URL ?? 'http://127.0.0.1:3000';

void test('loads short auth routes and navigates between forms', async () => {
    const browser = await chromium.launch({ channel: 'chromium' });
    try {
        const page = await browser.newPage({ baseURL });
        for (const [route, title, heading] of [
            ['signin', 'Sign in · Kivo', 'Welcome home.'],
            ['signup', 'Create an account · Kivo', 'Enter your invite code'],
        ]) {
            const response = await page.goto(`/${route}`);
            assert.equal(response.status(), 200);
            assert.equal(await page.title(), title);
            await page.getByRole('heading', { level: 1, exact: true, name: heading }).waitFor();
        }

        for (const route of ['signin', 'signup']) {
            const response = await page.request.get(`/auth/${route}`, { maxRedirects: 0 });
            assert.equal(response.status(), 404);
        }

        await page.getByRole('link', { exact: true, name: 'Sign in' }).click();
        await page.waitForURL('/signin');
        await page.getByRole('link', { name: 'Create an account' }).click();
        await page.waitForURL('/signup');
        await page.getByLabel('Invite code', { exact: true }).waitFor();
        await page.getByRole('link', { name: 'Explore the demo' }).click();
        await page.waitForURL('/family');

        await page.goto('/');
        await page.getByRole('link', { name: 'Sign-in preview' }).click();
        await page.waitForURL('/signin');
    } finally {
        await browser.close();
    }
});
