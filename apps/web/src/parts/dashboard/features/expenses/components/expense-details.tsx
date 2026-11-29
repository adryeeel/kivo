import { AvatarGroup } from '@kivo/ui/primitive/avatar';
import { Separator } from '@kivo/ui/primitive/separator';
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

import { formatMoney } from '../../../helpers/finance';
import type { Expense, DashboardData } from '../../../helpers/finance';

import { ExpenseMemberAvatar } from './expense-people';
import { ExpenseCategoryBadge } from './expense-category';

interface Props {
    data: DashboardData;
    expense: Expense | null;
    onClose: () => void;
}

export function ExpenseDetails({ data, expense, onClose }: Props) {
    const isPersonal = data.workspace.kind === 'personal';
    const payer = data.members.find((member) => member.id === expense?.payerId);
    const shares =
        expense?.shares.map((share) => ({
            ...share,
            member: data.members.find(({ id }) => id === share.memberId),
        })) ?? [];
    const dateFormat = new Intl.DateTimeFormat(data.workspace.locale, {
        timeZone: 'UTC',
        dateStyle: 'medium',
    });
    const handleOpenChange = (open: boolean) => {
        if (!open) onClose();
    };

    return (
        <Dialog open={expense !== null} onOpenChange={handleOpenChange}>
            <DialogContent className='wrap-anywhere'>
                <DialogHeader>
                    <DialogTitle>{expense?.description}</DialogTitle>
                    <DialogDescription>
                        {isPersonal
                            ? 'Personal expense details · Only you'
                            : 'Shared expense details'}
                    </DialogDescription>
                </DialogHeader>
                {expense && (
                    <>
                        <div className='bg-muted/45 flex flex-col gap-3 rounded-lg p-3'>
                            <div className='flex flex-wrap items-start justify-between gap-2'>
                                <dl>
                                    <dt className='text-muted-foreground text-xs font-medium'>
                                        Total
                                    </dt>
                                    <dd className='font-heading text-3xl font-semibold tracking-tight tabular-nums'>
                                        {formatMoney(expense.amountMinor, data.workspace)}
                                    </dd>
                                </dl>
                                <ExpenseCategoryBadge category={expense.category} />
                            </div>
                            <Separator />
                            <dl className='flex flex-wrap gap-x-6 gap-y-3'>
                                <div className='flex min-w-0 flex-col gap-1'>
                                    <dt className='text-muted-foreground text-xs'>Paid by</dt>
                                    <dd className='font-medium'>
                                        {payer?.name ?? 'Unknown payer'}
                                    </dd>
                                </div>
                                <div className='flex min-w-0 flex-col gap-1'>
                                    <dt className='text-muted-foreground text-xs'>Date</dt>
                                    <dd>
                                        <time dateTime={expense.date}>
                                            {dateFormat.format(
                                                new Date(`${expense.date}T12:00:00Z`),
                                            )}
                                        </time>
                                    </dd>
                                </div>
                            </dl>
                        </div>
                        {!isPersonal && shares.length > 1 && (
                            <section className='flex min-w-0 flex-col gap-2'>
                                <div className='flex flex-wrap items-center justify-between gap-2'>
                                    <h3 className='font-medium'>Split equally</h3>
                                    <AvatarGroup
                                        aria-hidden='true'
                                        className='*:data-[slot=avatar]:ring-popover flex-wrap gap-y-1'
                                    >
                                        {shares.map(({ member, memberId }) => (
                                            <ExpenseMemberAvatar
                                                key={memberId}
                                                member={member}
                                                title={member?.name}
                                            />
                                        ))}
                                    </AvatarGroup>
                                </div>
                                <dl className='divide-y'>
                                    {shares.map(({ member, memberId, amountMinor }) => (
                                        <div
                                            key={memberId}
                                            className='flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2 last:pb-0'
                                        >
                                            <dt>
                                                {member?.name ?? 'Unknown member'}
                                                {memberId === data.currentMemberId && (
                                                    <span className='text-muted-foreground'>
                                                        {' '}
                                                        (you)
                                                    </span>
                                                )}
                                            </dt>
                                            <dd className='ml-auto font-medium tabular-nums'>
                                                {formatMoney(amountMinor, data.workspace)}
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                            </section>
                        )}
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
