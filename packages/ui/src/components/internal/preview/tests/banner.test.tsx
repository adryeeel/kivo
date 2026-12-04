import { it, expect } from 'vitest';
import { render } from 'vitest-browser-react';

import { PreviewBanner } from '../index';

it.for([false, true])(
    'exposes supplied content as a preview notice with subtle mode %s',
    async (subtle) => {
        const screen = await render(
            <PreviewBanner subtle={subtle}>Changes reset on refresh.</PreviewBanner>,
        );

        const notice = screen.getByRole('complementary', { name: 'Preview notice' });
        await expect.element(notice).toHaveTextContent('Changes reset on refresh.');
    },
);
