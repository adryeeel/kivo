import { CheckIcon } from '@kivo/ui/icons/symbols';
import { Avatar, AvatarImage, AvatarFallback } from '@kivo/ui/primitive/avatar';

import { formatMoney } from '@/parts/dashboard/helpers/finance';
import type { DashboardData } from '@/parts/dashboard/helpers/finance';

interface Props {
    member: DashboardData['members'][number];
    amount: number;
    data: DashboardData;
}

export function MemberBalance({ data, member, amount }: Props) {
    return (
        <li className='flex flex-wrap items-center gap-2.5 py-3 first:pt-0 last:pb-0'>
            <Avatar>
                <AvatarImage src={member.avatar} alt='' />
                <AvatarFallback>{member.name.slice(0, 1)}</AvatarFallback>
            </Avatar>
            <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
                <p className='text-sm font-medium'>
                    {member.name}
                    {member.id === data.currentMemberId && (
                        <span className='text-muted-foreground font-normal'> (you)</span>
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
                {amount === 0 && <CheckIcon className='text-primary size-3.5' aria-hidden='true' />}
                {formatMoney(Math.abs(amount), data.workspace)}
            </span>
        </li>
    );
}
