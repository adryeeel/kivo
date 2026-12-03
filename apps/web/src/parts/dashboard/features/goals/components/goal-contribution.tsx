import {
    DialogTitle,
    DialogHeader,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

import type { Goal } from '@/parts/dashboard/helpers/finance';

import { GoalContributionForm } from './goal-contribution-form';

interface Props {
    goal: Goal;
    open: boolean;
    currency: string;
    onSaved: () => void;
    onContribute: (goalId: string, amountMinor: number) => void;
}

export function GoalContribution({ goal, open, onSaved, currency, onContribute }: Props) {
    return (
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Save for {goal.name.toLowerCase()}</DialogTitle>
                <DialogDescription>
                    This records money you’ve set aside yourself. Kivo doesn’t move money or verify
                    a bank balance. Sample changes reset on reload.
                </DialogDescription>
            </DialogHeader>
            <GoalContributionForm
                goal={goal}
                currency={currency}
                open={open}
                onSaved={onSaved}
                onContribute={onContribute}
            />
        </DialogContent>
    );
}
