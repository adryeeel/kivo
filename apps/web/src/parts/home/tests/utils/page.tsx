import { render } from 'vitest-browser-react';

import { ThemeProvider } from '@kivo/ui/providers/theme';

import PublicLayout from '@/app/(public)/layout';

import { HomePage } from '@/parts/home';

export function renderHome() {
    return render(
        <PublicLayout>
            <HomePage />
        </PublicLayout>,
        { wrapper: ThemeProvider },
    );
}
