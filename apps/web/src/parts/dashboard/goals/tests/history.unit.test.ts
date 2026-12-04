import { it, expect } from 'vitest';
import { mockDashboard } from '@dashboard/preview/mock-data';
import { recordGoalSaving } from '@dashboard/goals/helpers/record-goal-saving';

it('updates the current month without rewriting earlier goal snapshots or the original goal', () => {
    const goal = mockDashboard.goals[0];
    const updated = recordGoalSaving(goal, 6000, '2026-11');

    expect(updated.savedMinor).toBe(80000);
    expect(updated.history).toEqual([
        { month: '2026-09', savedMinor: 26000 },
        { month: '2026-10', savedMinor: 52000 },
        { month: '2026-11', savedMinor: 80000 },
    ]);
    expect(goal.savedMinor).toBe(74000);
    expect(goal.history?.at(-1)?.savedMinor).toBe(74000);
});

it('starts history with the recorded balance when earlier snapshots are unavailable', () => {
    const { history: _history, ...goal } = mockDashboard.goals[0];
    expect(recordGoalSaving(goal, 1000, '2026-12').history).toEqual([
        { month: '2026-12', savedMinor: 75000 },
    ]);
});
