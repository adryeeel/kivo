import { fileURLToPath } from 'node:url';
import { mergeConfig, defineConfig } from 'vitest/config';

import { browserConfig } from '@kivo/vitest/browser';

export default mergeConfig(
    browserConfig,
    defineConfig({
        test: {
            restoreMocks: true,
            fileParallelism: false,
            setupFiles: ['./src/tests/setup.browser.ts'],
        },
        resolve: {
            alias: {
                'next/link': fileURLToPath(new URL('./src/tests/mocks/link.tsx', import.meta.url)),
                'next/image': fileURLToPath(
                    new URL('./src/tests/mocks/image.tsx', import.meta.url),
                ),
            },
        },
        optimizeDeps: {
            include: [
                '@kivo/ui > @base-ui/react/accordion',
                '@kivo/ui > @base-ui/react/checkbox',
                '@kivo/ui > @base-ui/react/collapsible',
                '@kivo/ui > @base-ui/react/drawer',
                '@kivo/ui > @base-ui/react/tooltip',
            ],
        },
    }),
);
