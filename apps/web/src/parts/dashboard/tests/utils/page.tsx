import { useState } from 'react';
import { render } from 'vitest-browser-react';

import { ThemeProvider } from '@kivo/ui/providers/theme';

import { DebtsPage } from '../../debts';
import { GoalsPage } from '../../goals';
import { BudgetPage } from '../../budget';
import { IncomePage } from '../../income';
import { BalancesPage } from '../../balances';
import { ExpensesPage } from '../../expenses';
import { InsightsPage } from '../../insights';
import { OverviewPage } from '../../overview';
import { DashboardFrame } from '../../shell/frame';
import { mockDashboard } from '../../preview/mock-data';
import { PreviewProvider } from '../../preview/provider';
import { DashboardNavigationContext } from '../../navigation';
import { mockPersonalDashboard } from '../../preview/personal-data';
import { readDashboardFilters, dashboardDefaultMonth } from '../../filters';
import { type View, dashboardHref, matchDashboardPath } from '../../routes';

const pages = {
    debts: DebtsPage,
    goals: GoalsPage,
    budget: BudgetPage,
    income: IncomePage,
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
