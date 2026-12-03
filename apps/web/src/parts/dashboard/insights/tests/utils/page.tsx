import { render } from 'vitest-browser-react';
import { dashboardHref } from '@dashboard/routes';
import { Insights } from '@dashboard/insights/insights';
import type { DashboardData } from '@dashboard/finance';
import { mockDashboard } from '@dashboard/preview/mock-data';

import { ThemeProvider } from '@kivo/ui/providers/theme';

interface Props {
    data?: DashboardData;
    month?: string;
}

export function InsightsSubject({ month = '2026-11', data = mockDashboard }: Props) {
    return (
        <Insights
            data={data}
            month={month}
            categoryHref={(category) => dashboardHref('family', 'expenses', month, category)}
        />
    );
}

export function renderInsights(props: Props = {}) {
    return render(<InsightsSubject {...props} />, { wrapper: ThemeProvider });
}
