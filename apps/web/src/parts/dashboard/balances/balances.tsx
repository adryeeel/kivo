import { useRef } from 'react';
import type { Route } from 'next';
import type { DashboardData } from '@dashboard/model';
import { DashboardButtonLink } from '@dashboard/navigation';

import { InfoIcon } from '@kivo/ui/icons/symbols';
import { Button } from '@kivo/ui/primitive/button';
import {
    Card,
    CardTitle,
    CardHeader,
    CardAction,
    CardContent,
    CardDescription,
} from '@kivo/ui/primitive/card';
import {
    Popover,
    PopoverTitle,
    PopoverContent,
    PopoverTrigger,
    PopoverDescription,
} from '@kivo/ui/primitive/popover';

import { getBalanceDetails } from './activity';
import { PendingSplits } from './components/pending-splits';
import { MemberBalance } from './components/member-balance';
import { BalanceActivity } from './components/balance-activity';
import { PersonalBalance } from './components/personal-balance';
import { suggestRepayments } from './helpers/suggest-repayments';

interface Props {
    data: DashboardData;
    expanded?: boolean;
    onSplitExpense?: (id: string, participants: string[]) => void;
    viewAllHref?: Route;
}

export function Balances({ data, viewAllHref, onSplitExpense, expanded = false }: Props) {
    const details = getBalanceDetails(data);
    const familyTitle = useRef<HTMLHeadingElement>(null);
    const confirm = (id: string, participants: string[]) => {
        onSplitExpense?.(id, participants);
        familyTitle.current?.focus();
    };
    const family = (
        <Card size='sm' variant='outline' className='gap-2'>
            <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2'>
                <div className='flex min-w-0 flex-col gap-1'>
                    <CardTitle as='h2' ref={familyTitle} tabIndex={-1}>
                        Family balances
                    </CardTitle>
                    {!expanded && <CardDescription>All time</CardDescription>}
                </div>
                {expanded ? (
                    <CardAction className='-my-1 -mr-2'>
                        <Popover>
                            <PopoverTrigger
                                render={
                                    <Button
                                        size='icon-sm'
                                        variant='ghost'
                                        aria-label='About family balances'
                                        className='text-muted-foreground pointer-coarse:size-11'
                                    />
                                }
                            >
                                <InfoIcon aria-hidden='true' />
                            </PopoverTrigger>
                            <PopoverContent align='end'>
                                <PopoverTitle>About family balances</PopoverTitle>
                                <PopoverDescription>
                                    Shared expenses and confirmed payments count across all months.
                                    If you paid more than your share, you get money back. If you
                                    paid less, you owe the difference.
                                </PopoverDescription>
                                <p>
                                    Select a family member to see their calculation. Expenses
                                    waiting for a split are excluded.
                                </p>
                            </PopoverContent>
                        </Popover>
                    </CardAction>
                ) : (
                    viewAllHref && (
                        <CardAction className='-mt-1.5 -mr-3 max-w-full'>
                            <DashboardButtonLink
                                variant='ghost'
                                className='max-w-full whitespace-normal'
                                href={viewAllHref}
                            >
                                View balances
                            </DashboardButtonLink>
                        </CardAction>
                    )
                )}
            </CardHeader>
            <CardContent className='-mb-2'>
                <ul className='divide-y'>
                    {data.members.map((member) => (
                        <MemberBalance
                            key={member.id}
                            data={data}
                            member={member}
                            detail={details[member.id]}
                            expanded={expanded}
                        />
                    ))}
                </ul>
            </CardContent>
        </Card>
    );

    if (!expanded) return family;

    return (
        <div className='@container/balances grid min-w-0 gap-5'>
            <div className='grid min-w-0 grid-cols-1 gap-5 @min-[44rem]/balances:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]'>
                <PersonalBalance
                    data={data}
                    amount={details[data.currentMemberId].balance}
                    plan={suggestRepayments(data.members, details)}
                />
                {family}
            </div>
            {onSplitExpense && <PendingSplits data={data} onSplitExpense={confirm} />}
            <BalanceActivity data={data} />
        </div>
    );
}
