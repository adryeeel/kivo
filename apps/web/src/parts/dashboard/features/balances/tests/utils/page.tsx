import { render } from 'vitest-browser-react';

import { mockDashboard } from '@/parts/dashboard/const/mock-data';
import type { DashboardData } from '@/parts/dashboard/helpers/finance';

import { Balances } from '../../balances';

export function renderBalances(
    data: DashboardData = mockDashboard,
    expanded = false,
    onViewAll = () => {},
) {
    return render(<Balances data={data} expanded={expanded} onViewAll={onViewAll} />);
}
