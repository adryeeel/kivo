import { onTestFinished } from 'vitest';

export { enlargeText, setViewport } from '@kivo/vitest/helpers';

export function setTheme(theme: string) {
    const previous = document.documentElement.classList.contains('dark');

    onTestFinished(() => {
        document.documentElement.classList.toggle('dark', previous);
    });

    document.documentElement.classList.toggle('dark', theme === 'dark');
}
