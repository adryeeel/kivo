import { render } from 'vitest-browser-react';

import { ThemeProvider } from '@kivo/ui/providers/theme';

import { Insights } from '../../insights';
import { mockDashboard } from '../../../../const/mock-data';
import type { Category, DashboardData } from '../../../../helpers/finance';

interface Props {
    data?: DashboardData;
    month?: string;
    onCategorySelect?: (category: Category) => void;
}

export function InsightsSubject({
    month = '2026-11',
    data = mockDashboard,
    onCategorySelect = () => {},
}: Props) {
    return <Insights data={data} month={month} onCategorySelect={onCategorySelect} />;
}

export function renderInsights(props: Props = {}) {
    return render(<InsightsSubject {...props} />, { wrapper: ThemeProvider });
}
