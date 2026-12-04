import { it, expect } from 'vitest';
import { render } from 'vitest-browser-react';

import { Brand } from '../index';

it('names the home link from the wordmark and keeps the adjacent mark decorative', async () => {
    const screen = await render(
        <a href='/'>
            <Brand
                name='kivo'
                markSrc='data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22/%3E'
            />
        </a>,
    );

    const link = screen.getByRole('link', { exact: true, name: 'kivo' });
    await expect.element(link).toBeVisible();
    await expect.element(link.getByRole('img')).not.toBeInTheDocument();
    expect(link.element().querySelector('img')?.getAttribute('alt')).toBe('');
});
