import { useRef, useState } from 'react';

import { Button } from '@kivo/ui/primitive/button';
import { InfoIcon, ChevronDownIcon } from '@kivo/ui/icons/symbols';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@kivo/ui/primitive/collapsible';
import {
    Popover,
    PopoverTitle,
    PopoverContent,
    PopoverTrigger,
    PopoverDescription,
} from '@kivo/ui/primitive/popover';
import {
    Card,
    CardTitle,
    CardHeader,
    CardAction,
    CardFooter,
    CardContent,
    CardDescription,
} from '@kivo/ui/primitive/card';

import type { DashboardData } from '../../helpers/finance';
import { getHouseholdPlan } from '../../helpers/household-plan';
import { formatMoney, formatMonth } from '../../helpers/finance';

import { ContributionForm } from './components/contribution-form';

interface Props {
    data: DashboardData;
    month: string;
    onChange: (amountMinor: number) => void;
}

export function HouseholdContributions({ data, month, onChange }: Props) {
    const [open, setOpen] = useState(false);
    const editTrigger = useRef<HTMLButtonElement>(null);
    const contributions = data.contributions.filter((item) => item.month === month);
    const agreed = contributions.reduce((sum, item) => sum + item.amountMinor, 0);
    const target = data.recurringBills
        ? getHouseholdPlan(data, month).planned
        : (data.months.find((item) => item.value === month)?.budgetMinor ?? 0);
    const comparisonLabel = data.recurringBills ? 'Bill plan' : 'Household budget';
    const difference = agreed - target;
    const differenceLabel =
        difference === 0 ? 'Difference' : difference < 0 ? 'Below plan' : 'Above plan';
    const yours = contributions.find((item) => item.memberId === data.currentMemberId)?.amountMinor;
    const money = (amount: number) => formatMoney(amount, data.workspace);
    const closeContribution = () => {
        setOpen(false);
        editTrigger.current?.focus();
    };
    const saveContribution = (amount: number) => {
        onChange(amount);
        closeContribution();
    };

    return (
        <>
            <Card size='sm' variant='outline'>
                <CardHeader>
                    <CardTitle as='h2'>Home contributions</CardTitle>
                    <CardDescription>
                        Agreed amounts · {formatMonth(month, data.workspace.locale)}
                    </CardDescription>
                    <CardAction className='-mt-1.5 -mr-2'>
                        <Popover>
                            <PopoverTrigger
                                openOnHover
                                render={
                                    <Button
                                        size='icon-sm'
                                        variant='ghost'
                                        aria-label='About home contributions'
                                        className='pointer-coarse:size-11'
                                    />
                                }
                            >
                                <InfoIcon aria-hidden='true' />
                            </PopoverTrigger>
                            <PopoverContent align='end'>
                                <PopoverTitle>About home contributions</PopoverTitle>
                                <PopoverDescription>
                                    Agreed amounts, not payments. Expenses you pay still count
                                    toward balances.
                                </PopoverDescription>
                            </PopoverContent>
                        </Popover>
                    </CardAction>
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
                    <dl className='grid gap-y-2 border-t pt-3 text-sm'>
                        <div className='flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1'>
                            <dt className='font-medium'>Total agreed</dt>
                            <dd className='text-base font-semibold tabular-nums'>
                                {contributions.length ? money(agreed) : 'Not set'}
                            </dd>
                        </div>
                        <div className='text-muted-foreground flex flex-wrap justify-between gap-x-3 gap-y-1'>
                            <dt>{comparisonLabel}</dt>
                            <dd className='tabular-nums'>
                                {target > 0 ? money(target) : 'Not set'}
                            </dd>
                        </div>
                        {target > 0 && contributions.length > 0 && (
                            <div className='text-muted-foreground flex flex-wrap justify-between gap-x-3 gap-y-1'>
                                <dt>{differenceLabel}</dt>
                                <dd className='tabular-nums'>{money(Math.abs(difference))}</dd>
                            </div>
                        )}
                    </dl>
                </CardContent>
                <CardFooter>
                    <Collapsible open={open} onOpenChange={setOpen} className='w-full min-w-0'>
                        <CollapsibleTrigger
                            ref={editTrigger}
                            render={
                                <Button
                                    size='sm'
                                    variant='outline'
                                    className='group max-w-full whitespace-normal pointer-coarse:min-h-11'
                                />
                            }
                        >
                            Change your contribution
                            <ChevronDownIcon
                                aria-hidden='true'
                                data-icon='inline-end'
                                className='group-aria-expanded:rotate-180'
                            />
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                            <ContributionForm
                                key={month}
                                data={data}
                                month={month}
                                yours={yours}
                                onCancel={closeContribution}
                                onChange={saveContribution}
                            />
                        </CollapsibleContent>
                    </Collapsible>
                </CardFooter>
            </Card>
        </>
    );
}
