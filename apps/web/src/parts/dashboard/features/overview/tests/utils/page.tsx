import { useState } from 'react';
import { render } from 'vitest-browser-react';

import { ThemeProvider } from '@kivo/ui/providers/theme';

import { mockDashboard } from '@/parts/dashboard/const/mock-data';
import type { Category, DashboardData } from '@/parts/dashboard/helpers/finance';
import { getMonthlyTaxNotices } from '@/parts/dashboard/features/income/helpers/income';

import { Overview } from '../../overview';
import { getDebtOverview } from '../../helpers/get-debt-overview';

interface Props {
    month?: string;
    data?: DashboardData;
}

export function OverviewSubject({ month = '2026-11', data = mockDashboard }: Props) {
    const [category, setCategory] = useState<Category | 'all'>('all');

    const [currentMonth] = useState(() => new Date().toISOString().slice(0, 7));
    const personal = data.workspace.kind === 'personal';

    return (
        <Overview
            data={data}
            debt={personal ? getDebtOverview(data, currentMonth) : undefined}
            taxes={personal ? getMonthlyTaxNotices(data.taxNotices, month, data.asOf) : undefined}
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
