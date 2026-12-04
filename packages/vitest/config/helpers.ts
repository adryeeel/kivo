import { onTestFinished } from 'vitest';
import { page, commands } from 'vitest/browser';

declare module 'vitest/browser' {
    interface BrowserCommands {
        setReducedMotion(value: 'reduce' | 'no-preference'): Promise<void>;
    }
}

export async function reduceMotion() {
    const previous = matchMedia('(prefers-reduced-motion: reduce)').matches;

    onTestFinished(() => commands.setReducedMotion(previous ? 'reduce' : 'no-preference'));

    await commands.setReducedMotion('reduce');
}

export async function setViewport(width: number, height: number) {
    const previous = { width: window.innerWidth, height: window.innerHeight };

    onTestFinished(() => page.viewport(previous.width, previous.height));

    await page.viewport(width, height);
}

export function enlargeText() {
    const previous = document.documentElement.style.fontSize;

    onTestFinished(() => {
        document.documentElement.style.fontSize = previous;
    });

    document.documentElement.style.fontSize = '200%';
}
