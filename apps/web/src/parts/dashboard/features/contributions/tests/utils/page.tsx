import { render } from 'vitest-browser-react';

import { mockDashboard } from '@/parts/dashboard/const/mock-data';

import { HouseholdContributions } from '../../household-contributions';

export function renderContributions(onChange = (_amountMinor: number) => {}) {
    return render(
        <HouseholdContributions data={mockDashboard} month='2026-11' onChange={onChange} />,
    );
}
