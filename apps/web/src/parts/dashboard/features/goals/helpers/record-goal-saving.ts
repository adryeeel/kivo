import type { Goal } from '@/parts/dashboard/helpers/finance';

export function recordGoalSaving(goal: Goal, amountMinor: number, month: string): Goal {
    const savedMinor = goal.savedMinor + amountMinor;

    return {
        ...goal,
        savedMinor,
        history: [
            ...(goal.history ?? []).filter((item) => item.month !== month),
            { month, savedMinor },
        ].toSorted((a, b) => a.month.localeCompare(b.month)),
    };
}
