import { render } from 'vitest-browser-react';
import { dashboardHref } from '@dashboard/routes';
import { Overview } from '@dashboard/overview/overview';
import type { DashboardData } from '@dashboard/finance';
import { mockDashboard } from '@dashboard/preview/mock-data';
import { getHouseholdShares } from '@dashboard/preview/household-shares';

import { ThemeProvider } from '@kivo/ui/providers/theme';

interface Props {
    month?: string;
    data?: DashboardData;
}

export function OverviewSubject({ month = '2026-11', data = mockDashboard }: Props) {
    const hub = data.workspace.kind === 'personal' ? 'personal' : 'family';

    return (
        <Overview
            data={data}
            shares={getHouseholdShares(mockDashboard.expenses, data.currentMemberId)}
            month={month}
            links={{
                debts: dashboardHref(hub, 'debts'),
                goals: dashboardHref(hub, 'goals'),
                income: dashboardHref(hub, 'income'),
                expenses: dashboardHref(hub, 'expenses'),
                balances: dashboardHref(hub, 'balances'),
                family: dashboardHref('family', 'expenses'),
                budget: dashboardHref(hub, hub === 'family' ? 'expenses' : 'budget'),
                category: (category) => dashboardHref(hub, 'expenses', month, category),
            }}
            onContribution={() => {}}
            onContribute={() => {}}
        />
    );
}

export function renderOverview(props: Props = {}) {
    return render(<OverviewSubject {...props} />, { wrapper: ThemeProvider });
}
