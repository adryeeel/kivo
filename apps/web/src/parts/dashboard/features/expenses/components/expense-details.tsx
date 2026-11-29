import { Badge } from '@kivo/ui/primitive/badge';
import { ReceiptTextIcon } from '@kivo/ui/icons/symbols';
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

import { formatMoney } from '../../../helpers/finance';
import type { Expense, DashboardData } from '../../../helpers/finance';

interface Props {
    data: DashboardData;
    expense: Expense | null;
    onClose: () => void;
}

export function ExpenseDetails({ data, onClose, expense: selected }: Props) {
    const isPersonal = data.workspace.kind === 'personal';
    const dateFormat = new Intl.DateTimeFormat(data.workspace.locale, {
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
    });
    const handleOpenChange = (open: boolean) => {
        if (!open) onClose();
    };

    return (
        <Dialog open={selected !== null} onOpenChange={handleOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{selected?.description}</DialogTitle>
                    <DialogDescription>
                        {isPersonal
                            ? 'Personal expense details · Only you'
                            : 'Shared expense details'}
                    </DialogDescription>
                </DialogHeader>
                {selected && (
                    <div className='flex flex-col gap-5'>
                        <div className='flex flex-wrap items-center justify-between gap-3'>
                            <p className='font-heading text-3xl font-semibold tabular-nums'>
                                {formatMoney(selected.amountMinor, data.workspace)}
                            </p>
                            <Badge variant='secondary'>{selected.category}</Badge>
                        </div>
                        <p className='text-muted-foreground text-sm'>
                            Paid by{' '}
                            {data.members.find((member) => member.id === selected.payerId)?.name} on{' '}
                            {dateFormat.format(new Date(`${selected.date}T12:00:00Z`))}.
                        </p>
                        {isPersonal ? (
                            <p className='text-muted-foreground text-sm'>
                                This expense belongs to your personal workspace.
                            </p>
                        ) : (
                            <>
                                <h3 className='flex items-center gap-2 font-medium'>
                                    <ReceiptTextIcon className='size-4' aria-hidden='true' /> Split
                                    equally
                                </h3>
                                <dl className='flex flex-col gap-4'>
                                    {selected.shares.map((share) => (
                                        <div
                                            key={share.memberId}
                                            className='flex items-center justify-between gap-3'
                                        >
                                            <dt>
                                                {
                                                    data.members.find(
                                                        (member) => member.id === share.memberId,
                                                    )?.name
                                                }
                                                {share.memberId === data.currentMemberId
                                                    ? ' (you)'
                                                    : ''}
                                            </dt>
                                            <dd className='tabular-nums'>
                                                {formatMoney(share.amountMinor, data.workspace)}
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                            </>
                        )}
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
