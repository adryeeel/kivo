import { it, expect } from 'vitest';
import { render } from 'vitest-browser-react';

import { ThemeProvider } from '@kivo/ui/providers/theme';

import PublicLayout from '../layout';

it('renders the preview notice, public header, and page content', async () => {
    const screen = await render(
        <PublicLayout>
            <main>Welcome</main>
        </PublicLayout>,
        { wrapper: ThemeProvider },
    );

    const notice = screen.getByRole('complementary', { name: 'Preview notice' });
    await expect.element(notice).toMatchTextContent('Don’t enter real credentials.');
    expect(notice.elements()).toHaveLength(1);

    const header = screen.getByRole('banner');
    await expect
        .element(header.getByRole('link', { name: 'Kivo home' }))
        .toHaveAttribute('href', '/');
    await expect.element(header.getByRole('button', { name: /^Appearance:/ })).toBeVisible();

    await expect.element(screen.getByRole('main')).toHaveTextContent('Welcome');
});
