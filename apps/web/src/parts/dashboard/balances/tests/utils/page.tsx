import { render } from 'vitest-browser-react';
import { dashboardHref } from '@dashboard/routes';
import { Balances } from '@dashboard/balances/balances';
import type { DashboardData } from '@dashboard/finance';
import { mockDashboard } from '@dashboard/preview/mock-data';

export function renderBalances(data: DashboardData = mockDashboard, expanded = false) {
    return render(
        <Balances
            data={data}
            expanded={expanded}
            viewAllHref={dashboardHref('family', 'balances')}
        />,
    );
}
