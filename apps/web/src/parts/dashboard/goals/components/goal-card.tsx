import { useState } from 'react';
import type { Route } from 'next';
import type { ReactNode } from 'react';
import { formatMoney } from '@dashboard/utils/money';
import { DashboardButtonLink } from '@dashboard/navigation';
import type { Goal, DashboardData } from '@dashboard/model';

import { cn } from '@kivo/ui/lib/utils';
import { Badge } from '@kivo/ui/primitive/badge';
import { PlusIcon } from '@kivo/ui/icons/symbols';
import { Button } from '@kivo/ui/primitive/button';
import { SelectMenu } from '@kivo/ui/primitive/select';
import { Dialog, DialogTrigger } from '@kivo/ui/primitive/dialog';
import { Progress, ProgressLabel, ProgressValue } from '@kivo/ui/primitive/progress';
import {
    Card,
    CardTitle,
    CardHeader,
    CardAction,
    CardFooter,
    CardContent,
    CardDescription,
} from '@kivo/ui/primitive/card';

import { GoalContribution } from './goal-contribution';

interface Props {
    goal: Goal;
    workspace: DashboardData['workspace'];
    onContribute: (goalId: string, amountMinor: number) => void;
    viewAllHref?: Route;
    children?: ReactNode;
}

export function GoalCard({ goal, children, workspace, viewAllHref, onContribute }: Props) {
    const [open, setOpen] = useState(false);
    const closeContribution = () => setOpen(false);

    const percentage =
        goal.savedMinor >= goal.targetMinor
            ? 100
            : Math.min(99, Math.round((goal.savedMinor / goal.targetMinor) * 100));
    const remaining = Math.max(goal.targetMinor - goal.savedMinor, 0);
    const cover =
        goal.id === 'summer' || goal.id === 'personal-bike'
            ? "bg-[url('/brand/coast.webp')] bg-[position:center_64%]"
            : "bg-[url('/brand/forest.webp')] bg-center";
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <Card size='sm' variant='outline' className={cn('h-full', !viewAllHref && 'pt-0')}>
                {!viewAllHref && (
                    <div aria-hidden='true' className={cn('h-32 w-full bg-cover sm:h-40', cover)} />
                )}
                <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-3'>
                    <div className='flex min-w-0 flex-1 basis-48 flex-col gap-1'>
                        <CardTitle as='h3'>{goal.name}</CardTitle>
                        {goal.description && <CardDescription>{goal.description}</CardDescription>}
                    </div>
                    {viewAllHref && (
                        <CardAction className='-mt-1.5 -mr-3 max-w-full'>
                            <DashboardButtonLink
                                variant='ghost'
                                className='max-w-full whitespace-normal'
                                href={viewAllHref}
                            >
                                View goals
                            </DashboardButtonLink>
                        </CardAction>
                    )}
                </CardHeader>
                <CardContent className='flex flex-col gap-3'>
                    <p className='flex flex-wrap items-baseline gap-x-2 gap-y-1'>
                        <span className='font-heading text-3xl font-bold tracking-tight tabular-nums'>
                            {formatMoney(goal.savedMinor, workspace)}
                        </span>
                        <span className='text-muted-foreground text-sm tabular-nums'>
                            of {formatMoney(goal.targetMinor, workspace)}
                        </span>
                    </p>
                    <Progress
                        value={Math.min(goal.savedMinor, goal.targetMinor)}
                        max={goal.targetMinor}
                        aria-valuetext={`${formatMoney(goal.savedMinor, workspace)} marked saved toward ${formatMoney(goal.targetMinor, workspace)}`}
                    >
                        <ProgressLabel>Marked saved</ProgressLabel>
                        <ProgressValue>
                            {() => (
                                <Badge
                                    variant='secondary'
                                    className='text-primary bg-primary/10 tabular-nums'
                                >
                                    {percentage}%
                                </Badge>
                            )}
                        </ProgressValue>
                    </Progress>
                    {!viewAllHref && remaining > 0 && (
                        <SavingPlan goal={goal} workspace={workspace} remaining={remaining} />
                    )}
                    {children}
                </CardContent>
                <CardFooter className='mt-auto flex-wrap justify-between gap-3 border-t pt-4'>
                    <p className='text-muted-foreground text-sm'>
                        {remaining ? `${formatMoney(remaining, workspace)} to go` : 'Goal reached'}
                    </p>
                    <DialogTrigger
                        render={
                            <Button variant='outline' className='max-w-full whitespace-normal' />
                        }
                    >
                        <PlusIcon data-icon='inline-start' aria-hidden='true' />
                        Mark as saved<span className='sr-only'> for {goal.name}</span>
                    </DialogTrigger>
                </CardFooter>
            </Card>
            <GoalContribution
                goal={goal}
                currency={workspace.currency}
                open={open}
                onSaved={closeContribution}
                onContribute={onContribute}
            />
        </Dialog>
    );
}

function SavingPlan({
    goal,
    workspace,
    remaining,
}: Pick<Props, 'goal' | 'workspace'> & { remaining: number }) {
    const [months, setMonths] = useState(12);
    const perMonth = Math.ceil(remaining / months);
    const changeTerm = (value: string | null) => {
        if (value) setMonths(Number(value));
    };
    return (
        <div className='bg-muted/60 mt-2 flex flex-wrap items-center justify-between gap-3 rounded-xl p-3'>
            <div className='flex min-w-0 flex-col gap-1'>
                <span className='text-muted-foreground text-xs'>Monthly savings needed</span>
                <output
                    aria-label={`Monthly savings for ${goal.name}`}
                    className='font-heading text-lg font-bold tabular-nums'
                >
                    {formatMoney(perMonth, workspace)}
                </output>
            </div>
            <SelectMenu
                value={String(months)}
                items={[3, 6, 12, 18, 24, 36].map((term) => ({
                    value: String(term),
                    label: `${term} months`,
                }))}
                trigger={{ className: 'w-fit', 'aria-label': `Time to save for ${goal.name}` }}
                onValueChange={changeTerm}
            />
        </div>
    );
}
