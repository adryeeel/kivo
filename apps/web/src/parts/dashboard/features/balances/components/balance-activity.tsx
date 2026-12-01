import { Button } from '@kivo/ui/primitive/button';
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogContent,
    DialogTrigger,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

import type { DashboardData } from '../../../helpers/finance';
import { formatMoney, getBalanceActivity } from '../../../helpers/finance';

interface Props {
    data: DashboardData;
}

export function BalanceActivity({ data }: Props) {
    const { expenses, settlements } = getBalanceActivity(data);
    const names = new Map(data.members.map(({ id, name }) => [id, name]));
    const money = (amount: number) => formatMoney(amount, data.workspace);
    const dateFormat = new Intl.DateTimeFormat(data.workspace.locale, {
        timeZone: 'UTC',
        dateStyle: 'medium',
    });

    return (
        <Dialog>
            <DialogTrigger
                render={<Button size='sm' variant='outline' className='pointer-coarse:min-h-11' />}
            >
                View balance activity
            </DialogTrigger>
            <DialogContent className='sm:max-w-lg'>
                <DialogHeader>
                    <DialogTitle>Balance activity</DialogTitle>
                    <DialogDescription>
                        Split expenses and confirmed repayments across all months.
                    </DialogDescription>
                </DialogHeader>
                {expenses.length > 0 && (
                    <ul className='divide-y' aria-label='Split expenses'>
                        {expenses
                            .toSorted((a, b) => b.date.localeCompare(a.date))
                            .map((expense) => (
                                <li key={expense.id}>
                                    <details>
                                        <summary className='focus-visible:outline-ring cursor-pointer rounded-sm py-3 outline-offset-2'>
                                            <span className='font-medium'>
                                                {expense.description} · {money(expense.amountMinor)}
                                            </span>
                                            <span className='text-muted-foreground mt-1 block pl-4 text-xs'>
                                                Paid by {names.get(expense.payerId)} ·{' '}
                                                {dateFormat.format(new Date(expense.date))}
                                            </span>
                                        </summary>
                                        <dl className='mb-3 grid gap-2 pl-4'>
                                            {expense.shares.map(({ memberId, amountMinor }) => (
                                                <div
                                                    key={memberId}
                                                    className='flex justify-between gap-3'
                                                >
                                                    <dt>{names.get(memberId)}</dt>
                                                    <dd className='tabular-nums'>
                                                        {money(amountMinor)}
                                                    </dd>
                                                </div>
                                            ))}
                                        </dl>
                                    </details>
                                </li>
                            ))}
                    </ul>
                )}
                {settlements.length > 0 && (
                    <section>
                        <h3 className='font-medium'>Confirmed repayments</h3>
                        <ul className='mt-2 grid gap-2'>
                            {settlements.map(({ senderId, recipientId, amountMinor }, index) => (
                                <li key={`${senderId}:${recipientId}:${index}`}>
                                    {names.get(senderId)} paid {names.get(recipientId)}{' '}
                                    {money(amountMinor)}
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
                {!expenses.length && !settlements.length && <p>No balance activity yet.</p>}
            </DialogContent>
        </Dialog>
    );
}
