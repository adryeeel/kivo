import { useState } from 'react';
import type { Route } from 'next';
import type { ReactNode } from 'react';

import { Badge } from '@kivo/ui/primitive/badge';
import { PlusIcon } from '@kivo/ui/icons/symbols';
import { Button } from '@kivo/ui/primitive/button';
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

import { formatMoney } from '../../helpers/finance';
import { DashboardButtonLink } from '../../navigation';
import type { Goal, DashboardData } from '../../helpers/finance';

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

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <Card size='sm' variant='outline' className='h-full'>
                <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-3'>
                    <div className='flex min-w-0 flex-1 basis-48 flex-col gap-1'>
                        <CardTitle as='h3'>{goal.name}</CardTitle>
                        {goal.description && <CardDescription>{goal.description}</CardDescription>}
                    </div>
                    {viewAllHref && (
                        <CardAction className='-mt-1.5 -mr-3 max-w-full'>
                            <DashboardButtonLink
                                size='sm'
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
                        <span className='font-heading text-3xl font-semibold tracking-tight tabular-nums'>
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
                                <Badge variant='secondary' className='tabular-nums'>
                                    {Math.floor((goal.savedMinor / goal.targetMinor) * 100)}%
                                </Badge>
                            )}
                        </ProgressValue>
                    </Progress>
                    {children}
                </CardContent>
                <CardFooter className='mt-auto flex-wrap justify-between gap-3'>
                    <p className='text-muted-foreground text-sm'>
                        {formatMoney(Math.max(goal.targetMinor - goal.savedMinor, 0), workspace)} to
                        go
                    </p>
                    <DialogTrigger
                        render={
                            <Button
                                size='sm'
                                variant='outline'
                                className='max-w-full whitespace-normal'
                            />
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
