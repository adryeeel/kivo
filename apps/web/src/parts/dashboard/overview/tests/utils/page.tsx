import { useState } from 'react';
import { render } from 'vitest-browser-react';
import { dashboardHref } from '@dashboard/routes';
import type { DashboardData } from '@dashboard/model';
import { Overview } from '@dashboard/overview/overview';
import { getDebtSummary } from '@dashboard/debts/summary';
import { mockDashboard } from '@dashboard/preview/mock-data';
import { getMonthlyTaxNotices } from '@dashboard/income/helpers/income';
import { getHouseholdShares } from '@dashboard/preview/household-shares';

import { ThemeProvider } from '@kivo/ui/providers/theme';

interface Props {
    month?: string;
    data?: DashboardData;
}

export function OverviewSubject({ month = '2026-11', data = mockDashboard }: Props) {
    const hub = data.workspace.kind === 'personal' ? 'personal' : 'family';

    const [currentMonth] = useState(() => new Date().toISOString().slice(0, 7));

    return (
        <Overview
            data={data}
            debt={hub === 'personal' ? getDebtSummary(data, currentMonth) : undefined}
            taxes={
                hub === 'personal'
                    ? getMonthlyTaxNotices(data.taxNotices, month, data.asOf)
                    : undefined
            }
            shares={getHouseholdShares(mockDashboard.expenses, data.currentMemberId)}
            month={month}
            links={{
                debts: dashboardHref(hub, 'debts'),
                goals: dashboardHref(hub, 'goals'),
                income: dashboardHref(hub, 'income'),
                expenses: dashboardHref(hub, 'expenses'),
                balances: dashboardHref(hub, 'balances'),
                category: (category) => dashboardHref(hub, 'expenses', month, category),
            }}
            onReviewPayment={() => {}}
            onContribution={() => {}}
            onContribute={() => {}}
        />
    );
}

export function renderOverview(props: Props = {}) {
    return render(<OverviewSubject {...props} />, { wrapper: ThemeProvider });
}
