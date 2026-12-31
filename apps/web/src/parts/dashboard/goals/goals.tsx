import type { DashboardData } from '@dashboard/model';

import { GoalCard } from './components/goal-card';

interface Props {
    data: DashboardData;
    onContribute: (goalId: string, amountMinor: number) => void;
}

export function Goals({ data, onContribute }: Props) {
    return (
        <div className='flex flex-col gap-5'>
            <div className='grid gap-6 sm:grid-cols-2'>
                {data.goals.map((goal) => (
                    <GoalCard
                        key={goal.id}
                        goal={goal}
                        workspace={data.workspace}
                        onContribute={onContribute}
                    />
                ))}
            </div>
            <p className='text-muted-foreground text-sm leading-6'>
                Monthly estimates divide the amount left by the months selected, rounded up to the
                nearest cent. Savings stay separate from expenses and balances.
            </p>
        </div>
    );
}
