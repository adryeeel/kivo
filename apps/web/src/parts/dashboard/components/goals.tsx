import { useState } from 'react';

import { Input } from '@kivo/ui/primitive/input';
import { Button } from '@kivo/ui/primitive/button';
import { SunIcon, PlusIcon, ShieldCheckIcon } from '@kivo/ui/icons/symbols';
import { Field, FieldLabel, FieldError, FieldGroup } from '@kivo/ui/primitive/field';
import { Progress, ProgressLabel, ProgressValue } from '@kivo/ui/primitive/progress';
import {
    Card,
    CardTitle,
    CardHeader,
    CardFooter,
    CardContent,
    CardDescription,
} from '@kivo/ui/primitive/card';
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogFooter,
    DialogTrigger,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

import { formatMoney, parseAmount } from '../helpers/finance';
import type { Goal, DashboardData } from '../helpers/finance';

interface Props {
    goal: Goal;
    workspace: DashboardData['workspace'];
    onContribute: (goalId: string, amountMinor: number) => void;
}

export function GoalCard({ goal, workspace, onContribute }: Props) {
    const [open, setOpen] = useState(false);
    const [error, setError] = useState(false);
    const Icon = goal.id === 'summer' ? SunIcon : ShieldCheckIcon;

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                setOpen(next);
                setError(false);
            }}
        >
            <Card size='sm' variant='outline' className='h-full'>
                <CardHeader className='flex flex-row items-start gap-3'>
                    <span className='bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-lg'>
                        <Icon className='size-4' aria-hidden='true' />
                    </span>
                    <div className='flex min-w-0 flex-col gap-1'>
                        <CardTitle>
                            <h3>{goal.name}</h3>
                        </CardTitle>
                        <CardDescription>{goal.description}</CardDescription>
                    </div>
                </CardHeader>
                <CardContent className='flex flex-col gap-3'>
                    <p className='font-heading text-2xl font-semibold tracking-tight tabular-nums'>
                        {formatMoney(goal.savedMinor, workspace)}{' '}
                        <span className='text-muted-foreground font-sans text-sm font-normal'>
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
                            {() => `${Math.floor((goal.savedMinor / goal.targetMinor) * 100)}%`}
                        </ProgressValue>
                    </Progress>
                </CardContent>
                <CardFooter className='mt-auto flex-wrap justify-between gap-3'>
                    <p className='text-muted-foreground text-sm'>
                        {formatMoney(Math.max(goal.targetMinor - goal.savedMinor, 0), workspace)} to
                        go
                    </p>
                    <DialogTrigger render={<Button size='sm' variant='outline' />}>
                        <PlusIcon data-icon='inline-start' aria-hidden='true' />
                        Mark as saved<span className='sr-only'> for {goal.name}</span>
                    </DialogTrigger>
                </CardFooter>
            </Card>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Save for {goal.name.toLowerCase()}</DialogTitle>
                    <DialogDescription>
                        This records money you’ve set aside yourself. Kivo doesn’t move money or
                        verify a bank balance. Sample changes reset on reload.
                    </DialogDescription>
                </DialogHeader>
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (!open) return;
                        const amount = parseAmount(new FormData(event.currentTarget).get('amount'));

                        if (amount === null) {
                            setError(true);
                            return;
                        }
                        onContribute(goal.id, amount);
                        setOpen(false);
                        setError(false);
                    }}
                >
                    <FieldGroup className='gap-5'>
                        <Field data-invalid={error || undefined}>
                            <FieldLabel htmlFor={`goal-${goal.id}`}>Amount (EUR)</FieldLabel>
                            <Input
                                id={`goal-${goal.id}`}
                                name='amount'
                                inputMode='decimal'
                                placeholder='0.00'
                                required
                                aria-invalid={error || undefined}
                                onChange={() => setError(false)}
                            />
                            {error && (
                                <FieldError>
                                    Enter an amount from 0.01 to 10,000,000 using a decimal point.
                                </FieldError>
                            )}
                        </Field>
                        <DialogFooter>
                            <Button size='sm' type='submit'>
                                Mark sample amount as saved
                            </Button>
                        </DialogFooter>
                    </FieldGroup>
                </form>
            </DialogContent>
        </Dialog>
    );
}
