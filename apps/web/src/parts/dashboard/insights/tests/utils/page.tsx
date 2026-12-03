import { render } from 'vitest-browser-react';

import { ThemeProvider } from '@kivo/ui/providers/theme';

import { Insights } from '../../insights';
import { dashboardHref } from '../../../routes';
import { mockDashboard } from '../../../preview/mock-data';
import type { DashboardData } from '../../../helpers/finance';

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
