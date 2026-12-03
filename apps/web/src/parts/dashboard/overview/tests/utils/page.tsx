import { render } from 'vitest-browser-react';

import { ThemeProvider } from '@kivo/ui/providers/theme';

import { Overview } from '../../overview';
import { dashboardHref } from '../../../routes';
import { mockDashboard } from '../../../preview/mock-data';
import type { DashboardData } from '../../../helpers/finance';
import { getHouseholdShares } from '../../../preview/household-shares';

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
