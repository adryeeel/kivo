import { render } from 'vitest-browser-react';

import { getContributionSummary } from '../../summary';
import { mockDashboard } from '../../../preview/mock-data';
import { HouseholdContributions } from '../../household-contributions';

export function renderContributions(onChange = (_amountMinor: number) => {}) {
    return render(
        <HouseholdContributions
            summary={getContributionSummary(mockDashboard, '2026-11')}
            onChange={onChange}
        />,
    );
}
