import { usePreviewSpace } from '@dashboard/preview';
import { formatMoney } from '@dashboard/utils/money';
import { type Hub, type Goal } from '@dashboard/model';

import { recordGoalSaving } from './helpers/record-goal-saving';

export function useGoalActions(hub: Hub) {
    const { data, update, announce } = usePreviewSpace(hub);

    const saveGoal = (goal: Goal) => {
        update((space) => ({ ...space, goals: [...space.goals, goal] }));
        announce(`Added “${goal.name}”. Sample changes reset on reload.`);
    };

    const contribute = (goalId: string, amountMinor: number) => {
        update((space) => ({
            ...space,
            goals: space.goals.map((goal) =>
                goal.id === goalId
                    ? recordGoalSaving(goal, amountMinor, space.asOf.slice(0, 7))
                    : goal,
            ),
        }));
        announce(
            `${formatMoney(amountMinor, data.workspace)} marked saved. Sample changes reset on reload.`,
        );
    };

    return { saveGoal, contribute };
}
