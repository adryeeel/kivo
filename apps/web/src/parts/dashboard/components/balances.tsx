import { Button } from '@kivo/ui/primitive/button';
import { CheckIcon } from '@kivo/ui/icons/symbols';
import { Avatar, AvatarImage, AvatarFallback } from '@kivo/ui/primitive/avatar';
import {
    Card,
    CardTitle,
    CardHeader,
    CardFooter,
    CardContent,
    CardDescription,
} from '@kivo/ui/primitive/card';

import type { DashboardData } from '../helpers/finance';
import { formatMoney, getBalances } from '../helpers/finance';

interface Props {
    data: DashboardData;
    expanded?: boolean;
    onViewAll: () => void;
}

export function Balances({ data, onViewAll, expanded = false }: Props) {
    const balances = getBalances(data);

    return (
        <Card size='sm' variant='outline'>
            <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2'>
                <div className='flex min-w-0 flex-col gap-1'>
                    <CardTitle>
                        <h2>Family balances</h2>
                    </CardTitle>
                    <CardDescription>All time</CardDescription>
                </div>
                {!expanded && (
                    <Button size='sm' variant='ghost' onClick={onViewAll}>
                        View balances
                    </Button>
                )}
            </CardHeader>
            <CardContent>
                <ul className='divide-y'>
                    {data.members.map((member) => {
                        const amount = balances[member.id];

                        return (
                            <li
                                key={member.id}
                                className='flex flex-wrap items-center gap-2.5 py-3 first:pt-0 last:pb-0'
                            >
                                <Avatar>
                                    <AvatarImage src={member.avatar} alt='' />
                                    <AvatarFallback>{member.name.slice(0, 1)}</AvatarFallback>
                                </Avatar>
                                <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
                                    <p className='text-sm font-medium'>
                                        {member.name}
                                        {member.id === data.currentMemberId && (
                                            <span className='text-muted-foreground font-normal'>
                                                {' '}
                                                (you)
                                            </span>
                                        )}
                                    </p>
                                    <p className='text-muted-foreground text-sm'>
                                        {amount < 0
                                            ? 'Owes the family'
                                            : amount > 0
                                              ? 'Owed by the family'
                                              : 'Settled up'}
                                    </p>
                                </div>
                                <span className='flex items-center gap-1.5 text-sm font-medium tabular-nums'>
                                    {amount === 0 && (
                                        <CheckIcon
                                            className='text-primary size-3.5'
                                            aria-hidden='true'
                                        />
                                    )}
                                    {formatMoney(Math.abs(amount), data.workspace)}
                                </span>
                            </li>
                        );
                    })}
                </ul>
            </CardContent>
            {expanded && (
                <CardFooter className='flex flex-col items-start gap-3'>
                    <p className='text-muted-foreground text-sm leading-6'>
                        Positive balances mean a member is owed money; negative balances mean they
                        owe the family. Shared expenses and confirmed payments determine these
                        balances. Kivo does not send money.
                    </p>
                    <p className='text-muted-foreground text-sm leading-6'>
                        Recording and confirming payments will be available when accounts are
                        connected.
                    </p>
                </CardFooter>
            )}
        </Card>
    );
}
