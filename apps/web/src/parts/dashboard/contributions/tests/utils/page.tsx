import { render } from 'vitest-browser-react';
import { mockDashboard } from '@dashboard/preview/mock-data';
import { getContributionSummary } from '@dashboard/contributions/summary';
import { HouseholdContributions } from '@dashboard/contributions/household-contributions';

export function renderContributions(onChange = (_amountMinor: number) => {}) {
    return render(
        <HouseholdContributions
            summary={getContributionSummary(mockDashboard, '2026-11')}
            onChange={onChange}
        />,
    );
}
