import { render } from 'vitest-browser-react';

import { Goals } from '../../goals';
import { mockDashboard } from '../../../../const/mock-data';

export function renderGoals(onContribute = (_goalId: string, _amountMinor: number) => {}) {
    return render(<Goals data={mockDashboard} onContribute={onContribute} />);
}
