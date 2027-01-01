import { useState } from 'react';
import type { RefObject } from 'react';
import { formatMoney } from '@dashboard/utils/money';
import type { Expense, DashboardData } from '@dashboard/model';

import { Button } from '@kivo/ui/primitive/button';
import { AvatarGroup } from '@kivo/ui/primitive/avatar';
import { useIsMobile } from '@kivo/ui/hooks/use-mobile';
import { Separator } from '@kivo/ui/primitive/separator';
import { Drawer, DrawerTitle, DrawerContent, DrawerDescription } from '@kivo/ui/primitive/drawer';
import {
    Sheet,
    SheetTitle,
    SheetHeader,
    SheetContent,
    SheetDescription,
} from '@kivo/ui/primitive/sheet';

import { ExpenseMemberAvatar } from './expense-people';
import { ExpenseCategoryBadge } from './expense-category';

interface Props {
    data: DashboardData;
    expense: Expense | null;
    returnFocus: RefObject<HTMLButtonElement | null>;
    onClose: () => void;
    onSplitExpense?: (id: string, members: string[]) => void;
}

function PendingSplit({
    data,
    expense,
    onSplit,
}: {
    data: DashboardData;
    expense: Expense;
    onSplit: NonNullable<Props['onSplitExpense']>;
}) {
    const [error, setError] = useState('');
    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const members = new FormData(event.currentTarget)
            .getAll('member')
            .filter((member) => typeof member === 'string');
        if (!members.length) {
            setError('Choose at least one family member.');
            return;
        }
        onSplit(expense.id, members);
    };
    return (
        <form onSubmit={submit} className='flex flex-col gap-3'>
            <fieldset>
                <legend className='font-medium'>Split pending</legend>
                <p className='text-muted-foreground mb-2 text-sm'>
                    Choose who shares this expense evenly.
                </p>
                {data.members.map((member) => (
                    <label key={member.id} className='flex min-h-11 items-center gap-2 text-sm'>
                        <input
                            type='checkbox'
                            name='member'
                            value={member.id}
                            defaultChecked
                            className='accent-primary size-4'
                        />
                        {member.name}
                    </label>
                ))}
            </fieldset>
            {error && (
                <p role='alert' className='text-destructive text-sm'>
                    {error}
                </p>
            )}
            <Button type='submit' className='self-end'>
                Confirm split
            </Button>
        </form>
    );
}

export function ExpenseDetails({ data, expense, onClose, returnFocus, onSplitExpense }: Props) {
    const isMobile = useIsMobile();
    const isPersonal = data.workspace.kind === 'personal';
    const handleOpenChange = (open: boolean) => {
        if (!open) onClose();
    };

    const description = isPersonal
        ? 'Personal expense details · Only you'
        : 'Shared expense details';
    const body = <Receipt data={data} expense={expense} onSplitExpense={onSplitExpense} />;

    if (isMobile) {
        return (
            <Drawer open={expense !== null} onOpenChange={handleOpenChange} swipeDirection='down'>
                <DrawerContent className='wrap-anywhere' finalFocus={returnFocus}>
                    <div className='flex flex-col gap-1.5 pr-12'>
                        <DrawerTitle className='font-heading text-base font-medium'>
                            {expense?.description}
                        </DrawerTitle>
                        <DrawerDescription className='text-muted-foreground text-sm'>
                            {description}
                        </DrawerDescription>
                    </div>
                    {body}
                </DrawerContent>
            </Drawer>
        );
    }

    return (
        <Sheet open={expense !== null} onOpenChange={handleOpenChange} modal={false}>
            <SheetContent
                showOverlay={false}
                finalFocus={returnFocus}
                className='overflow-y-auto wrap-anywhere data-[side=right]:sm:max-w-md'
            >
                <SheetHeader className='pr-14'>
                    <SheetTitle>{expense?.description}</SheetTitle>
                    <SheetDescription>{description}</SheetDescription>
                </SheetHeader>
                <div className='px-6 pb-6'>{body}</div>
            </SheetContent>
        </Sheet>
    );
}

export function Receipt({
    data,
    expense,
    onSplitExpense,
}: Pick<Props, 'data' | 'expense' | 'onSplitExpense'>) {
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
    return (
        <div className='flex min-w-0 flex-col gap-4'>
            {expense && (
                <>
                    <div className='bg-primary/5 flex flex-col gap-3 rounded-xl p-4'>
                        <div className='flex flex-wrap items-start justify-between gap-2'>
                            <dl>
                                <dt className='text-muted-foreground text-xs font-medium'>Total</dt>
                                <dd className='font-heading text-3xl font-bold tracking-tight tabular-nums'>
                                    {formatMoney(expense.amountMinor, data.workspace)}
                                </dd>
                            </dl>
                            <ExpenseCategoryBadge category={expense.category} />
                        </div>
                        <Separator />
                        <dl className='flex flex-wrap gap-x-6 gap-y-3'>
                            <div className='flex min-w-0 flex-col gap-1'>
                                <dt className='text-muted-foreground text-xs'>Paid by</dt>
                                <dd className='font-medium'>{payer?.name ?? 'Unknown payer'}</dd>
                            </div>
                            <div className='flex min-w-0 flex-col gap-1'>
                                <dt className='text-muted-foreground text-xs'>Date</dt>
                                <dd>
                                    <time dateTime={expense.date}>
                                        {dateFormat.format(new Date(`${expense.date}T12:00:00Z`))}
                                    </time>
                                </dd>
                            </div>
                        </dl>
                    </div>
                    {expense.splitPending &&
                        (onSplitExpense ? (
                            <PendingSplit
                                key={expense.id}
                                data={data}
                                expense={expense}
                                onSplit={onSplitExpense}
                            />
                        ) : (
                            <p>Split pending</p>
                        ))}
                    {!isPersonal && shares.length > 0 && (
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
        </div>
    );
}
