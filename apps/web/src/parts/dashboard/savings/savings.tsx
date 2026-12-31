import { GoalCard } from '@dashboard/goals';
import { formatMoney } from '@dashboard/utils/money';
import type { DashboardData } from '@dashboard/model';

import { Empty, EmptyTitle, EmptyHeader, EmptyDescription } from '@kivo/ui/primitive/empty';
import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';

export function Savings({
    data,
    onContribute,
}: {
    data: DashboardData;
    onContribute: (goalId: string, amountMinor: number) => void;
}) {
    const { goals, workspace } = data;
    const saved = goals.reduce((sum, goal) => sum + goal.savedMinor, 0);
    const reached = goals.filter((goal) => goal.savedMinor >= goal.targetMinor).length;

    return (
        <div className='flex min-w-0 flex-col gap-5'>
            <Card
                size='sm'
                variant='outline'
                className='from-primary/8 bg-linear-to-r to-transparent to-75%'
            >
                <CardHeader>
                    <CardTitle as='h2'>Total marked saved</CardTitle>
                    <CardDescription>
                        Across your personal savings goals. Monthly estimates round up to the
                        nearest cent.
                    </CardDescription>
                </CardHeader>
                <CardContent className='flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1'>
                    <p className='font-heading text-3xl font-semibold tracking-tight tabular-nums'>
                        {formatMoney(saved, workspace)}
                    </p>
                    {goals.length > 0 && (
                        <p className='text-muted-foreground text-sm'>
                            {reached} of {goals.length} {goals.length === 1 ? 'goal' : 'goals'}{' '}
                            reached
                        </p>
                    )}
                </CardContent>
            </Card>
            {goals.length > 0 ? (
                <div className='grid gap-5 sm:grid-cols-2'>
                    {goals.map((goal) => (
                        <GoalCard
                            key={goal.id}
                            goal={goal}
                            workspace={workspace}
                            onContribute={onContribute}
                        />
                    ))}
                </div>
            ) : (
                <Card size='sm' variant='outline'>
                    <CardContent>
                        <Empty>
                            <EmptyHeader>
                                <EmptyTitle>No savings goals yet</EmptyTitle>
                                <EmptyDescription>
                                    Add a goal to start tracking what you set aside.
                                </EmptyDescription>
                            </EmptyHeader>
                        </Empty>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
