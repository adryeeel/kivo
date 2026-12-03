import { render } from 'vitest-browser-react';

import { Budget } from '../../budget';
import { mockDashboard } from '../../../preview/mock-data';
import type { DashboardData } from '../../../helpers/finance';
import { getHouseholdShares } from '../../../preview/household-shares';

export function renderBudget(data: DashboardData, family: DashboardData = mockDashboard) {
    return render(
        <Budget
            data={data}
            shares={getHouseholdShares(family.expenses, data.currentMemberId)}
            month='2026-11'
        />,
    );
}
