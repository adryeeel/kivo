import { render } from 'vitest-browser-react';
import { Goals } from '@dashboard/goals/goals';
import { mockDashboard } from '@dashboard/preview/mock-data';

export function renderGoals(onContribute = (_goalId: string, _amountMinor: number) => {}) {
    return render(<Goals data={mockDashboard} onContribute={onContribute} />);
}
