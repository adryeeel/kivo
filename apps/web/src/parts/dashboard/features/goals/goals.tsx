import { TargetIcon } from '@kivo/ui/icons/symbols';

import type { DashboardData } from '../../helpers/finance';

import { GoalCard } from './components/goal-card';

interface Props {
    data: DashboardData;
    onContribute: (goalId: string, amountMinor: number) => void;
}

export function Goals({ data, onContribute }: Props) {
    return (
        <section aria-labelledby='goals-title' className='flex flex-col gap-5'>
            <div className='flex flex-wrap items-center justify-between gap-3'>
                <div className='flex items-center gap-2'>
                    <TargetIcon className='text-primary size-5' aria-hidden='true' />
                    <h2 id='goals-title' className='font-heading text-lg font-semibold'>
                        Working toward, together
                    </h2>
                </div>
            </div>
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
                Goal amounts are money you’ve marked as saved, separate from expenses and balances.
            </p>
        </section>
    );
}
