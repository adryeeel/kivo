import type { Route } from 'next';
import { formatMoney } from '@dashboard/utils/money';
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

import { getBalances } from './activity';
import { MemberBalance } from './components/member-balance';
import { BalanceActivity } from './components/balance-activity';
import { suggestRepayments } from './helpers/suggest-repayments';

interface Props {
    data: DashboardData;
    expanded?: boolean;
    viewAllHref?: Route;
}

export function Balances({ data, viewAllHref, expanded = false }: Props) {
    const balances = getBalances(data);
    const suggestions = expanded ? suggestRepayments(data.members, balances) : [];

    const summary = (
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
                                    Repayments happen outside Kivo. This preview shows suggestions
                                    and sample history.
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
            <CardContent className='grid gap-4'>
                {expanded && (
                    <section
                        aria-label='Suggested repayments'
                        className='bg-primary/10 text-primary grid gap-2 rounded-xl p-4'
                    >
                        <h3 className='font-semibold'>Suggested repayments</h3>
                        {suggestions.length ? (
                            <ul className='grid gap-2'>
                                {suggestions.map(({ id, sender, amount, recipient }) => (
                                    <li
                                        key={id}
                                        className='flex flex-wrap justify-between gap-x-3 gap-y-1'
                                    >
                                        <span>
                                            {sender} <span aria-hidden='true'>→</span>
                                            <span className='sr-only'> pays </span> {recipient}
                                        </span>
                                        <span className='font-heading text-xl font-bold tabular-nums'>
                                            {formatMoney(amount, data.workspace)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className='text-muted-foreground'>Everyone is settled up.</p>
                        )}
                    </section>
                )}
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

    return expanded ? (
        <div className='grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)]'>
            {summary}
            <BalanceActivity data={data} />
        </div>
    ) : (
        summary
    );
}
