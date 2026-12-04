import { vi, beforeEach } from 'vitest';
import 'vitest-browser-react';

import '@kivo/ui/styles.css';

import { LinkMock } from './mocks/link';

// Vitest applies CommonJS default interop to the next/link factory result.
vi.mock('next/link', () => LinkMock);

beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();

    document.documentElement.classList.remove('dark');
    document.documentElement.removeAttribute('style');

    // Next injects font variables; use sans-serif fallbacks outside its runtime.
    document.documentElement.style.setProperty('--font-public-sans', 'Arial, sans-serif');
    document.documentElement.style.setProperty('--font-manrope', 'Arial, sans-serif');
});
