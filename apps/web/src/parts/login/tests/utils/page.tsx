import { render } from 'vitest-browser-react';

import { ThemeProvider } from '@kivo/ui/providers/theme';

import PublicLayout from '@/app/(public)/layout';

import { LoginPage } from '@/parts/login';

export function renderLogin() {
    return render(
        <PublicLayout>
            <LoginPage />
        </PublicLayout>,
        { wrapper: ThemeProvider },
    );
}
