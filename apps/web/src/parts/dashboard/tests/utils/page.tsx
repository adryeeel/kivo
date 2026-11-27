import { render } from 'vitest-browser-react';

import { ThemeProvider } from '@kivo/ui/providers/theme';

import { Dashboard } from '../../dashboard';
import { mockDashboard } from '../../const/mock-data';
import { mockPersonalDashboard } from '../../const/personal-data';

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
