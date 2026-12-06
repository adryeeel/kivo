import { test } from 'node:test';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const baseURL = process.env.KIVO_TEST_URL ?? 'http://127.0.0.1:3000';

void test('missing routes offer a working way home', async () => {
    const browser = await chromium.launch({ channel: 'chromium' });
    try {
        const page = await browser.newPage({ baseURL });
        const response = await page.goto('/missing/page');
        assert.equal(response.status(), 404);
        await page.getByRole('heading', { level: 1, name: 'Page not found.' }).waitFor();
        assert.equal(await page.getByRole('complementary', { name: 'Preview notice' }).count(), 0);

        await page.getByRole('link', { exact: true, name: 'Go to home' }).focus();
        await page.keyboard.press('Enter');
        await page.waitForURL('/');
        await page
            .getByRole('heading', { level: 1, name: 'Family money, clearer together.' })
            .waitFor();
    } finally {
        await browser.close();
    }
});

void test('invalid spaces and unavailable views use the same not-found page', async () => {
    const browser = await chromium.launch({ channel: 'chromium' });
    try {
        const page = await browser.newPage({ baseURL });
        for (const route of ['/missing-space/expenses', '/family/budget']) {
            await page.goto(route);
            await page.getByRole('heading', { level: 1, name: 'Page not found.' }).waitFor();
            assert.equal(
                await page
                    .getByRole('link', { exact: true, name: 'Go to home' })
                    .getAttribute('href'),
                '/',
            );
            assert.equal(await page.getByRole('main').count(), 1);
            assert.equal(
                await page.getByRole('complementary', { name: 'Preview notice' }).count(),
                0,
            );
        }
    } finally {
        await browser.close();
    }
});
