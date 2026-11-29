import { Button } from '@kivo/ui/primitive/button';
import {
    Card,
    CardTitle,
    CardHeader,
    CardAction,
    CardFooter,
    CardContent,
    CardDescription,
} from '@kivo/ui/primitive/card';

import { getBalances } from '../../helpers/finance';
import type { DashboardData } from '../../helpers/finance';

import { MemberBalance } from './components/member-balance';

interface Props {
    data: DashboardData;
    expanded?: boolean;
    onViewAll: () => void;
}

export function Balances({ data, onViewAll, expanded = false }: Props) {
    const balances = getBalances(data);

    return (
        <Card size='sm' variant='outline'>
            <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-2'>
                <div className='flex min-w-0 flex-col gap-1'>
                    <CardTitle>
                        <h2>Family balances</h2>
                    </CardTitle>
                    <CardDescription>All time</CardDescription>
                </div>
                {!expanded && (
                    <CardAction className='-mt-1.5 -mr-3 max-w-full'>
                        <Button
                            size='sm'
                            variant='ghost'
                            className='max-w-full whitespace-normal'
                            onClick={onViewAll}
                        >
                            View balances
                        </Button>
                    </CardAction>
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
