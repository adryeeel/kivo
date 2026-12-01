import { useId, useState } from 'react';

import { Button } from '@kivo/ui/primitive/button';
import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';
import {
    Accordion,
    AccordionItem,
    AccordionContent,
    AccordionTrigger,
} from '@kivo/ui/primitive/accordion';

import type { DashboardData } from '../../../helpers/finance';
import { formatMoney, getBalanceActivity } from '../../../helpers/finance';

interface Props {
    data: DashboardData;
}

const previewCount = 5;

export function BalanceActivity({ data }: Props) {
    const titleId = useId();
    const expensesId = useId();
    const [showAll, setShowAll] = useState(false);
    const { expenses, settlements } = getBalanceActivity(data);
    const names = new Map(data.members.map(({ id, name }) => [id, name]));
    const money = (amount: number) => formatMoney(amount, data.workspace);
    const dateFormat = new Intl.DateTimeFormat(data.workspace.locale, {
        timeZone: 'UTC',
        dateStyle: 'medium',
    });
    const orderedExpenses = expenses.toSorted((a, b) => b.date.localeCompare(a.date));
    const visibleExpenses = showAll ? orderedExpenses : orderedExpenses.slice(0, previewCount);

    return (
        <section aria-labelledby={titleId}>
            <Card size='sm' variant='outline'>
                <CardHeader>
                    <CardTitle as='h2' id={titleId}>
                        Balance activity
                    </CardTitle>
                    <CardDescription>
                        Split expenses and confirmed repayments across all months.
                    </CardDescription>
                </CardHeader>
                <CardContent className='grid gap-5'>
                    {expenses.length > 0 && (
                        <section>
                            <h3 className='mb-2 text-sm font-semibold'>Split expenses</h3>
                            <Accordion id={expensesId} className='divide-y border-y'>
                                {visibleExpenses.map((expense) => (
                                    <AccordionItem key={expense.id} value={expense.id}>
                                        <AccordionTrigger heading='h4' className='gap-2'>
                                            <span className='flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-3 gap-y-1'>
                                                <span className='grid min-w-0 flex-1 basis-32 gap-0.5'>
                                                    <span className='wrap-anywhere'>
                                                        {expense.description}
                                                    </span>
                                                    <span className='text-muted-foreground text-xs font-normal'>
                                                        Paid by {names.get(expense.payerId)} ·{' '}
                                                        <time dateTime={expense.date}>
                                                            {dateFormat.format(
                                                                new Date(expense.date),
                                                            )}
                                                        </time>
                                                    </span>
                                                </span>
                                                <span className='shrink-0 font-semibold tabular-nums'>
                                                    {money(expense.amountMinor)}
                                                </span>
                                            </span>
                                        </AccordionTrigger>
                                        <AccordionContent>
                                            <div className='bg-muted/45 rounded-lg px-3 py-2.5 text-sm'>
                                                <p className='text-muted-foreground mb-2 text-xs font-medium'>
                                                    Split breakdown
                                                </p>
                                                <dl className='grid gap-1.5'>
                                                    {expense.shares.map(
                                                        ({ memberId, amountMinor }) => (
                                                            <div
                                                                key={memberId}
                                                                className='flex flex-wrap justify-between gap-x-3'
                                                            >
                                                                <dt>{names.get(memberId)}</dt>
                                                                <dd className='font-medium tabular-nums'>
                                                                    {money(amountMinor)}
                                                                </dd>
                                                            </div>
                                                        ),
                                                    )}
                                                </dl>
                                            </div>
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                            {expenses.length > previewCount && (
                                <Button
                                    size='sm'
                                    variant='ghost'
                                    className='mt-2 pointer-coarse:min-h-11'
                                    aria-expanded={showAll}
                                    aria-controls={expensesId}
                                    onClick={() => setShowAll(!showAll)}
                                >
                                    {showAll
                                        ? 'Show fewer expenses'
                                        : `Show all ${expenses.length} expenses`}
                                </Button>
                            )}
                        </section>
                    )}
                    {settlements.length > 0 && (
                        <section>
                            <h3 className='mb-2 text-sm font-semibold'>Confirmed repayments</h3>
                            <ul className='divide-y border-y text-sm'>
                                {settlements.map(
                                    ({ senderId, recipientId, amountMinor }, index) => (
                                        <li
                                            key={`${senderId}:${recipientId}:${index}`}
                                            className='flex flex-wrap justify-between gap-x-3 gap-y-1 py-2.5'
                                        >
                                            <span>
                                                {names.get(senderId)} paid {names.get(recipientId)}
                                            </span>
                                            <span className='font-medium tabular-nums'>
                                                {money(amountMinor)}
                                            </span>
                                        </li>
                                    ),
                                )}
                            </ul>
                        </section>
                    )}
                    {!expenses.length && !settlements.length && (
                        <p className='text-muted-foreground text-sm'>No balance activity yet.</p>
                    )}
                </CardContent>
            </Card>
        </section>
    );
}
