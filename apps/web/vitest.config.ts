import { fileURLToPath } from 'node:url';
import { mergeConfig, defineConfig, defaultExclude } from 'vitest/config';

import { baseConfig } from '@kivo/vitest/base';
import { browserConfig } from '@kivo/vitest/browser';

const unitTests = '**/*.unit.test.ts';

const browser = mergeConfig(browserConfig, {
    resolve: {
        alias: {
            'next/navigation': fileURLToPath(
                new URL('./src/tests/mocks/navigation.ts', import.meta.url),
            ),
        },
    },
    test: {
        name: 'browser',
        // Vitest's default glob also matches the Node project's specs.
        exclude: [...defaultExclude, unitTests],
        setupFiles: ['./src/tests/setup.browser.ts'],
        browser: { viewport: { width: 1440, height: 900 } },
    },
});

export default mergeConfig(
    baseConfig,
    defineConfig({
        test: {
            projects: [{ extends: true, test: { name: 'unit', include: [unitTests] } }, browser],
        },
    }),
);
