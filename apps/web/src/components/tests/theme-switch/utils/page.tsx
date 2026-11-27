import { render } from 'vitest-browser-react';

import { ThemeProvider } from '@kivo/ui/providers/theme';

import { ThemeSwitch } from '@/components/theme-switch';

function Page({ compact }: { compact: boolean }) {
    return (
        <ThemeProvider defaultTheme='light'>
            <ThemeSwitch compact={compact} />
        </ThemeProvider>
    );
}

export function renderThemeSwitch(compact = false) {
    return render(<Page compact={compact} />);
}
