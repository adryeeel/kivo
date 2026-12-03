import type { Route } from 'next';
import { getBalances } from '@dashboard/finance';
import type { DashboardData } from '@dashboard/finance';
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

import { MemberBalance } from './components/member-balance';

interface Props {
    data: DashboardData;
    expanded?: boolean;
    viewAllHref?: Route;
}

export function Balances({ data, viewAllHref, expanded = false }: Props) {
    const balances = getBalances(data);

    return (
        <Card size='sm' variant='outline'>
            <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-2'>
                <div className='flex min-w-0 flex-col gap-1'>
                    <CardTitle as='h2'>Family balances</CardTitle>
                    <CardDescription>All time</CardDescription>
                </div>
                {expanded ? (
                    <CardAction className='-mt-1.5 -mr-2'>
                        <Popover>
                            <PopoverTrigger
                                openOnHover
                                render={
                                    <Button
                                        size='icon-sm'
                                        variant='ghost'
                                        aria-label='About family balances'
                                        className='pointer-coarse:size-11'
                                    />
                                }
                            >
                                <InfoIcon aria-hidden='true' />
                            </PopoverTrigger>
                            <PopoverContent align='end'>
                                <PopoverTitle>About family balances</PopoverTitle>
                                <PopoverDescription>
                                    Shared expenses and confirmed payments determine who owes money
                                    and who is owed. Balances cover all months.
                                </PopoverDescription>
                                <p>
                                    Repayments happen outside Kivo. Recording them requires
                                    connected accounts.
                                </p>
                            </PopoverContent>
                        </Popover>
                    </CardAction>
                ) : (
                    viewAllHref && (
                        <CardAction className='-mt-1.5 -mr-3 max-w-full'>
                            <DashboardButtonLink
                                size='sm'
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
            <CardContent>
                <ul className='divide-y'>
                    {data.members.map((member) => (
                        <MemberBalance
                            key={member.id}
                            data={data}
                            member={member}
                            amount={balances[member.id]}
                        />
                    ))}
                </ul>
            </CardContent>
        </Card>
    );
}
