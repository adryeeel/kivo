import type { Hub } from '../helpers/finance';
import { usePreviewSpace } from '../preview/provider';

export function useContributionActions(hub: Hub, month: string) {
    const { update } = usePreviewSpace('family');
    const { announce } = usePreviewSpace(hub);

    const saveContribution = (amountMinor: number) => {
        update((space) => ({
            ...space,
            contributions: [
                ...space.contributions.filter(
                    (item) => item.month !== month || item.memberId !== space.currentMemberId,
                ),
                { month, amountMinor, memberId: space.currentMemberId },
            ],
        }));
        announce(
            'Your agreed contribution is shared with the family. Income and taxes stay private.',
        );
    };

    return { saveContribution };
}
