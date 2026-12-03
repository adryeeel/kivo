import { useState } from 'react';
import { DebtsPage } from '@dashboard/debts';
import { GoalsPage } from '@dashboard/goals';
import { render } from 'vitest-browser-react';
import { IncomePage } from '@dashboard/income';
import { SavingsPage } from '@dashboard/savings';
import { BalancesPage } from '@dashboard/balances';
import { ExpensesPage } from '@dashboard/expenses';
import { InsightsPage } from '@dashboard/insights';
import { OverviewPage } from '@dashboard/overview';
import { PreviewProvider } from '@dashboard/preview';
import { DashboardFrame } from '@dashboard/shell/frame';
import { mockDashboard } from '@dashboard/preview/mock-data';
import { DashboardNavigationContext } from '@dashboard/navigation';
import { mockPersonalDashboard } from '@dashboard/preview/personal-data';
import { readDashboardFilters, dashboardDefaultMonth } from '@dashboard/filters';
import { type View, dashboardHref, matchDashboardPath } from '@dashboard/routes';

import { ThemeProvider } from '@kivo/ui/providers/theme';

const pages = {
    debts: DebtsPage,
    goals: GoalsPage,
    income: IncomePage,
    savings: SavingsPage,
    balances: BalancesPage,
    expenses: ExpensesPage,
    insights: InsightsPage,
    overview: OverviewPage,
} satisfies Record<View, typeof OverviewPage>;

function DashboardSubject() {
    const [location, go] = useState<string>(dashboardHref('family', 'overview'));
    const [initialData] = useState(() =>
        structuredClone({
            family: mockDashboard,
            personal: mockPersonalDashboard,
        }),
    );
    const url = new URL(location, 'http://localhost');
    const route = matchDashboardPath(url.pathname);
    if (!route) throw new Error(`Invalid dashboard test location: ${location}`);
    const { hub, view } = route;
    const period = initialData[hub];
    const { month, category } = readDashboardFilters(
        hub,
        view,
        period,
        Object.fromEntries(url.searchParams),
    );
    const Page = pages[view];

    return (
        <PreviewProvider initialData={initialData}>
            <DashboardNavigationContext.Provider
                value={{
                    hub,
                    view,
                    month,
                    push: go,
                    replace: go,
                    followLink: go,
                    defaultMonth: dashboardDefaultMonth(period),
                }}
            >
                <DashboardFrame>
                    <Page hub={hub} month={month} category={category} />
                </DashboardFrame>
            </DashboardNavigationContext.Provider>
        </PreviewProvider>
    );
}

export function renderDashboard() {
    return render(<DashboardSubject />, { wrapper: ThemeProvider });
}
