import { render } from 'vitest-browser-react';

import { Budget } from '../../budget';
import { mockDashboard } from '../../../../const/mock-data';
import type { DashboardData } from '../../../../helpers/finance';

export function renderBudget(
    data: DashboardData = mockDashboard,
    family: DashboardData = mockDashboard,
) {
    return render(<Budget data={data} family={family} month='2026-11' onContribution={() => {}} />);
}
