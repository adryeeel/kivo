import { useId, useState } from 'react';
import { formatMoney } from '@dashboard/utils/money';
import type { DashboardData } from '@dashboard/model';

import { Button } from '@kivo/ui/primitive/button';
import { CheckIcon } from '@kivo/ui/icons/symbols';
import { Card, CardTitle, CardHeader, CardContent } from '@kivo/ui/primitive/card';

import { getBalanceActivity } from '../activity';

import { ExpenseHistory } from './expense-history';

interface Props {
    data: DashboardData;
}

export function BalanceActivity({ data }: Props) {
    const titleId = useId();
    const { expenses, settlements } = getBalanceActivity(data);
    const [view, setView] = useState('expenses');
    const showExpenses = expenses.length > 0 && (view === 'expenses' || !settlements.length);
    const members = new Map(data.members.map((member) => [member.id, member]));
    const money = (amount: number) => formatMoney(amount, data.workspace);
    const filters = [
        { id: 'expenses', label: 'Expenses', count: expenses.length },
        { id: 'repayments', label: 'Repayments', count: settlements.length },
    ];

    return (
        <section aria-labelledby={titleId}>
            <Card size='sm' variant='outline' className='@container gap-4'>
                <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-3'>
                    <div className='grid gap-1'>
                        <CardTitle as='h2' id={titleId}>
                            Balance activity
                        </CardTitle>
                        {showExpenses && (
                            <p className='text-muted-foreground text-sm'>
                                Balance impact is what you paid minus your share.
                            </p>
                        )}
                        {!showExpenses && settlements.length > 0 && (
                            <p className='text-muted-foreground text-sm'>
                                Only confirmed repayments count toward balances.
                            </p>
                        )}
                    </div>
                    {expenses.length > 0 && settlements.length > 0 && (
                        <fieldset
                            aria-label='Activity type'
                            className='bg-muted flex max-w-full flex-wrap rounded-lg p-1'
                        >
                            {filters.map(({ id, label, count }) => (
                                <Button
                                    key={id}
                                    variant='ghost'
                                    aria-pressed={view === id}
                                    onClick={() => setView(id)}
                                    className='text-muted-foreground aria-pressed:text-foreground aria-pressed:bg-card min-w-0 shrink rounded-md px-2 text-[0.8125rem] aria-pressed:shadow-xs @min-[24rem]:px-3 @min-[24rem]:text-sm pointer-coarse:min-h-11'
                                >
                                    {label}
                                    <span className='text-muted-foreground text-xs tabular-nums'>
                                        {count}
                                    </span>
                                </Button>
                            ))}
                        </fieldset>
                    )}
                </CardHeader>
                <CardContent>
                    {!expenses.length && !settlements.length ? (
                        <p className='text-muted-foreground'>No balance activity yet.</p>
                    ) : showExpenses ? (
                        <ExpenseHistory data={data} expenses={expenses} members={members} />
                    ) : (
                        <section aria-label='Confirmed repayments'>
                            <ul className='divide-y border-t'>
                                {settlements.map(
                                    ({ senderId, recipientId, amountMinor }, index) => (
                                        <li
                                            key={`${senderId}:${recipientId}:${index}`}
                                            className='flex items-center gap-3 py-3 last:pb-0'
                                        >
                                            <span className='bg-primary/10 text-primary grid size-8 shrink-0 place-items-center rounded-full'>
                                                <CheckIcon className='size-4' aria-hidden='true' />
                                            </span>
                                            <div className='min-w-0 flex-1'>
                                                <p className='font-medium'>
                                                    {members.get(senderId)?.name} paid{' '}
                                                    {members.get(recipientId)?.name}
                                                </p>
                                                <p className='text-muted-foreground text-xs'>
                                                    Confirmed
                                                </p>
                                            </div>
                                            <span className='font-semibold tabular-nums'>
                                                {money(amountMinor)}
                                            </span>
                                        </li>
                                    ),
                                )}
                            </ul>
                        </section>
                    )}
                </CardContent>
            </Card>
        </section>
    );
}
