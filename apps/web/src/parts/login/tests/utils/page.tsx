import { render } from 'vitest-browser-react';

import { ThemeProvider } from '@kivo/ui/providers/theme';

import { AuthPage } from '@/parts/login';

export function renderLogin() {
    return render(<AuthPage />, { wrapper: ThemeProvider });
}
