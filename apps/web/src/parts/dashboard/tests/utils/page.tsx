import { render } from 'vitest-browser-react';

import { ThemeProvider } from '@kivo/ui/providers/theme';

import { Dashboard } from '@/parts/dashboard/dashboard';
import { mockDashboard } from '@/parts/dashboard/const/mock-data';
import { mockPersonalDashboard } from '@/parts/dashboard/const/personal-data';

export function renderDashboard() {
    return render(
        <Dashboard
            initialData={structuredClone({
                family: mockDashboard,
                personal: mockPersonalDashboard,
            })}
        />,
        {
            wrapper: ThemeProvider,
        },
    );
}
