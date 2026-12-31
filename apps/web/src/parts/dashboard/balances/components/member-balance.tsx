import { formatMoney } from '@dashboard/utils/money';
import type { Member, DashboardData } from '@dashboard/model';

import { cn } from '@kivo/ui/lib/utils';
import { ChevronRightIcon } from '@kivo/ui/icons/symbols';
import { Avatar, AvatarImage, AvatarFallback } from '@kivo/ui/primitive/avatar';
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogTrigger,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

import type { BalanceDetail } from '../activity';

interface Props {
    member: Member;
    detail: BalanceDetail;
    data: DashboardData;
    expanded: boolean;
}

export function MemberBalance({ data, member, detail, expanded }: Props) {
    const { paid, sent, share, balance, received } = detail;
    const me = member.id === data.currentMemberId;
    const status = balance < 0 ? 'Owes' : balance > 0 ? 'Gets back' : 'Settled up';
    const money = (amount: number) => formatMoney(Math.abs(amount), data.workspace);
    const rows = [
        { value: paid, label: 'Paid for shared expenses' },
        { value: -share, label: me ? 'Your share' : `${member.name}’s share` },
        { value: sent, label: 'Repayments sent' },
        { value: -received, label: 'Repayments received' },
    ];
    const content = (
        <>
            <Avatar aria-hidden='true'>
                <AvatarImage src={member.avatar} alt='' />
                <AvatarFallback>{member.name.slice(0, 1)}</AvatarFallback>
            </Avatar>
            <span className='min-w-0 flex-1 font-medium wrap-anywhere'>
                {member.name}
                {me && <span className='text-muted-foreground font-normal'> (you)</span>}
            </span>
            <span
                className={cn(
                    'flex max-w-[55%] flex-wrap items-center justify-end gap-x-2 gap-y-0.5 text-right',
                    balance > 0
                        ? 'text-primary'
                        : balance < 0
                          ? 'text-(--category-utilities)'
                          : 'text-muted-foreground',
                )}
            >
                <span className='text-xs font-medium'>{status}</span>
                <span className='font-semibold wrap-anywhere tabular-nums'>{money(balance)}</span>
            </span>
        </>
    );
    const row = 'flex w-full items-center gap-2 py-3 text-left sm:gap-3';
    if (!expanded) return <li className={row}>{content}</li>;

    return (
        <li>
            <Dialog>
                <DialogTrigger
                    className={cn(
                        row,
                        'hover:bg-muted/50 focus-visible:outline-ring -mx-2 w-[calc(100%+1rem)] cursor-pointer rounded-lg px-2 outline-offset-1',
                    )}
                >
                    {content}
                    <ChevronRightIcon
                        className='text-muted-foreground size-4 shrink-0'
                        aria-hidden='true'
                    />
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {me ? 'Your balance' : `${member.name}’s balance`}
                        </DialogTitle>
                        <DialogDescription>
                            All shared expenses and confirmed repayments across all months.
                        </DialogDescription>
                    </DialogHeader>
                    <dl className='grid gap-3'>
                        {rows.map(({ label, value }) => (
                            <div key={label} className='flex flex-wrap justify-between gap-2'>
                                <dt className='text-muted-foreground'>{label}</dt>
                                <dd className='font-medium tabular-nums'>
                                    {value > 0 ? '+' : value < 0 ? '−' : ''}
                                    {money(value)}
                                </dd>
                            </div>
                        ))}
                        <div className='flex flex-wrap items-center justify-between gap-2 border-t pt-4 font-semibold'>
                            <dt>
                                {me && balance !== 0
                                    ? balance > 0
                                        ? 'You’re owed'
                                        : 'You owe'
                                    : status}
                            </dt>
                            <dd className='font-heading text-xl tabular-nums'>{money(balance)}</dd>
                        </div>
                    </dl>
                </DialogContent>
            </Dialog>
        </li>
    );
}
