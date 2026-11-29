import { render } from 'vitest-browser-react';

import { Balances } from '../../balances';
import { mockDashboard } from '../../../../const/mock-data';
import type { DashboardData } from '../../../../helpers/finance';

export function renderBalances(
    data: DashboardData = mockDashboard,
    expanded = false,
    onViewAll = () => {},
) {
    return render(<Balances data={data} expanded={expanded} onViewAll={onViewAll} />);
}
