import { useState } from 'react';
import { render } from 'vitest-browser-react';

import { ThemeProvider } from '@kivo/ui/providers/theme';

import { Overview } from '../../overview';
import { mockDashboard } from '../../../../const/mock-data';
import type { Category, DashboardData } from '../../../../helpers/finance';

interface Props {
    month?: string;
    data?: DashboardData;
}

export function OverviewSubject({ month = '2026-11', data = mockDashboard }: Props) {
    const [category, setCategory] = useState<Category | 'all'>('all');

    return (
        <Overview
            data={data}
            family={mockDashboard}
            month={month}
            category={category}
            onCategoryChange={setCategory}
            onCategorySelect={() => {}}
            onNavigate={() => {}}
            onReviewPayment={() => {}}
            onContribution={() => {}}
            onContribute={() => {}}
        />
    );
}

export function renderOverview(props: Props = {}) {
    return render(<OverviewSubject {...props} />, { wrapper: ThemeProvider });
}
