import { render } from 'vitest-browser-react';

import { mockDashboard } from '@/parts/dashboard/const/mock-data';

import { Goals } from '../../goals';

export function renderGoals(onContribute = (_goalId: string, _amountMinor: number) => {}) {
    return render(<Goals data={mockDashboard} onContribute={onContribute} />);
}
