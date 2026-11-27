import { useState } from 'react';

import { Input } from '@kivo/ui/primitive/input';
import { Button } from '@kivo/ui/primitive/button';
import { Field, FieldLabel, FieldGroup, FieldError } from '@kivo/ui/primitive/field';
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
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

import type { DashboardData } from '../helpers/finance';
import { parseNonnegativeAmount } from '../helpers/income';
import { formatMoney, formatMonth } from '../helpers/finance';

interface Props {
    data: DashboardData;
    month: string;
    onChange: (amountMinor: number) => void;
}

export function HouseholdContributions({ data, month, onChange }: Props) {
    const [open, setOpen] = useState(false);
    const [error, setError] = useState('');
    const contributions = data.contributions.filter((item) => item.month === month);
    const agreed = contributions.reduce((sum, item) => sum + item.amountMinor, 0);
    const target = data.months.find((item) => item.value === month)?.budgetMinor ?? 0;
    const yours = contributions.find((item) => item.memberId === data.currentMemberId)?.amountMinor;
    const money = (amount: number) => formatMoney(amount, data.workspace);

    return (
        <>
            <Card size='sm' variant='outline'>
                <CardHeader>
                    <CardTitle>
                        <h2>Home contributions</h2>
                    </CardTitle>
                    <CardDescription>
                        {formatMonth(month, data.workspace.locale)} · Shared amounts only
                    </CardDescription>
                </CardHeader>
                <CardContent className='flex flex-col gap-4'>
                    <dl className='flex flex-col gap-3'>
                        {data.members.map((member) => {
                            const contribution = contributions.find(
                                (item) => item.memberId === member.id,
                            );
                            return (
                                <div
                                    key={member.id}
                                    className='flex flex-wrap items-baseline justify-between gap-2 text-sm'
                                >
                                    <dt>
                                        {member.name}
                                        {member.id === data.currentMemberId ? ' (you)' : ''}
                                    </dt>
                                    <dd className='font-medium tabular-nums'>
                                        {contribution ? money(contribution.amountMinor) : 'Not set'}
                                    </dd>
                                </div>
                            );
                        })}
                    </dl>
                    <div className='flex flex-col gap-2 border-t pt-3'>
                        <p className='flex flex-wrap justify-between gap-2 text-sm'>
                            <span className='text-muted-foreground'>Total agreed</span>
                            <span className='font-medium tabular-nums'>{money(agreed)}</span>
                        </p>
                        <p className='text-muted-foreground text-sm'>
                            {agreed < target
                                ? `${money(target - agreed)} below`
                                : agreed > target
                                  ? `${money(agreed - target)} above`
                                  : 'Matches'}{' '}
                            the {money(target)} household budget.
                        </p>
                    </div>
                    <p className='text-muted-foreground text-sm leading-6'>
                        Agreed amounts, not payments. Expenses you pay still count toward balances.
                    </p>
                </CardContent>
                <CardFooter>
                    <Button size='sm' variant='outline' onClick={() => setOpen(true)}>
                        Change your contribution
                    </Button>
                </CardFooter>
            </Card>
            <Dialog
                open={open}
                onOpenChange={(next) => {
                    setError('');
                    setOpen(next);
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Your household contribution</DialogTitle>
                        <DialogDescription>
                            Share only the amount you agreed to contribute for{' '}
                            {formatMonth(month, data.workspace.locale)}. Salary, clients, rates, and
                            tax details are not shared.
                        </DialogDescription>
                    </DialogHeader>
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            if (!open) return;
                            const amount = parseNonnegativeAmount(
                                new FormData(event.currentTarget).get('amount'),
                            );
                            if (amount === null) {
                                setError(
                                    'Enter an amount using a decimal point, including 0 if agreed.',
                                );
                                return;
                            }
                            onChange(amount);
                            setError('');
                            setOpen(false);
                        }}
                    >
                        <FieldGroup className='gap-4'>
                            <Field>
                                <FieldLabel htmlFor='household-contribution'>
                                    Your agreed contribution (EUR)
                                </FieldLabel>
                                <Input
                                    id='household-contribution'
                                    name='amount'
                                    inputMode='decimal'
                                    defaultValue={((yours ?? 0) / 100).toFixed(2)}
                                    required
                                />
                            </Field>
                            {error && <FieldError>{error}</FieldError>}
                            <DialogFooter>
                                <Button size='sm' type='submit'>
                                    Share sample contribution
                                </Button>
                            </DialogFooter>
                        </FieldGroup>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
