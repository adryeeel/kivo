import { mergeConfig } from 'vitest/config';

import { browserConfig } from '@kivo/vitest/browser';

export default mergeConfig(browserConfig, {
    test: { fileParallelism: false },
    resolve: { dedupe: ['react', 'react-dom'] },
});
