import '@kivo/ui/styles.css';

import { onTestFinished } from 'vitest';
import { render } from 'vitest-browser-react';

import { ThemeProvider } from '@kivo/ui/providers/theme';

import { ThemeSwitch } from '../../index';

function Page({ compact }: { compact: boolean }) {
    return (
        <ThemeProvider defaultTheme='light'>
            <ThemeSwitch compact={compact} />
        </ThemeProvider>
    );
}

export function renderThemeSwitch(compact = false) {
    const previousTheme = localStorage.getItem('theme');
    const previousClassName = document.documentElement.className;
    const previousColorScheme = document.documentElement.style.colorScheme;

    onTestFinished(() => {
        if (previousTheme === null) {
            localStorage.removeItem('theme');
        } else {
            localStorage.setItem('theme', previousTheme);
        }

        document.documentElement.className = previousClassName;
        document.documentElement.style.colorScheme = previousColorScheme;
    });

    localStorage.removeItem('theme');

    return render(<Page compact={compact} />);
}
