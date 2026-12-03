import { render } from 'vitest-browser-react';

import { Balances } from '../../balances';
import { dashboardHref } from '../../../routes';
import { mockDashboard } from '../../../preview/mock-data';
import type { DashboardData } from '../../../helpers/finance';

export function renderBalances(data: DashboardData = mockDashboard, expanded = false) {
    return render(
        <Balances
            data={data}
            expanded={expanded}
            viewAllHref={dashboardHref('family', 'balances')}
        />,
    );
}
