import { render } from 'vitest-browser-react';
import { Budget } from '@dashboard/budget/budget';
import type { DashboardData } from '@dashboard/finance';
import { mockDashboard } from '@dashboard/preview/mock-data';
import { getHouseholdShares } from '@dashboard/preview/household-shares';

export function renderBudget(data: DashboardData, family: DashboardData = mockDashboard) {
    return render(
        <Budget
            data={data}
            shares={getHouseholdShares(family.expenses, data.currentMemberId)}
            month='2026-11'
        />,
    );
}
