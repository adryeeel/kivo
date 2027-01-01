import { useId, useState } from 'react';
import { formatMoney } from '@dashboard/utils/money';
import { ExpenseCategoryIcon } from '@dashboard/expenses';
import type { Member, Expense, DashboardData } from '@dashboard/model';

import { cn } from '@kivo/ui/lib/utils';
import { Button } from '@kivo/ui/primitive/button';
import { ChevronDownIcon } from '@kivo/ui/icons/symbols';
import { Avatar, AvatarImage, AvatarFallback } from '@kivo/ui/primitive/avatar';
import {
    Accordion,
    AccordionItem,
    AccordionContent,
    AccordionTrigger,
} from '@kivo/ui/primitive/accordion';

import { expenseImpact } from '../activity';

interface Props {
    data: DashboardData;
    expenses: Expense[];
    members: Map<string, Member>;
}

const previewCount = 5;
const columns =
    'grid min-w-0 flex-1 items-center gap-x-3 grid-cols-[minmax(0,1fr)_auto] @min-[42rem]:grid-cols-[minmax(0,2fr)_1fr_0.8fr_0.8fr_0.9fr]';

export function ExpenseHistory({ data, members, expenses }: Props) {
    const expensesId = useId();
    const [showAll, setShowAll] = useState(false);
    const money = (amount: number) => formatMoney(amount, data.workspace);
    const dateFormat = new Intl.DateTimeFormat(data.workspace.locale, {
        timeZone: 'UTC',
        dateStyle: 'medium',
    });
    const orderedExpenses = expenses.toSorted((a, b) => b.date.localeCompare(a.date));
    const visibleExpenses = showAll ? orderedExpenses : orderedExpenses.slice(0, previewCount);
    return (
        <>
            <div
                aria-hidden='true'
                className={cn(
                    columns,
                    'text-muted-foreground bg-muted/60 -mx-(--card-spacing) border-y py-2.5 pr-[calc(var(--card-spacing)+1.75rem)] pl-(--card-spacing) text-xs font-medium',
                )}
            >
                <span>Expense</span>
                <span className='hidden @min-[42rem]:block'>Paid by</span>
                <span className='hidden text-right @min-[42rem]:block'>Total</span>
                <span className='hidden text-right @min-[42rem]:block'>Your share</span>
                <span className='text-right'>Balance impact</span>
            </div>
            <Accordion id={expensesId} className='divide-y'>
                {visibleExpenses.map((expense) => {
                    const payer = members.get(expense.payerId);
                    const { paid, share, change } = expenseImpact(expense, data.currentMemberId);
                    const effect =
                        change === 0
                            ? money(0)
                            : (change > 0 ? '+' : '−') + money(Math.abs(change));
                    return (
                        <AccordionItem key={expense.id} value={expense.id}>
                            <AccordionTrigger className='gap-3'>
                                <span className={columns}>
                                    <span className='flex min-w-0 items-center gap-3'>
                                        <ExpenseCategoryIcon category={expense.category} />
                                        <span className='grid min-w-0 gap-0.5'>
                                            <span className='wrap-anywhere'>
                                                {expense.description}
                                            </span>
                                            <span className='text-muted-foreground text-xs font-normal'>
                                                <span className='@min-[42rem]:hidden'>
                                                    Paid by {payer?.name} ·{' '}
                                                </span>
                                                <time dateTime={expense.date}>
                                                    {dateFormat.format(new Date(expense.date))}
                                                </time>
                                            </span>
                                        </span>
                                    </span>
                                    <span className='hidden items-center gap-2 @min-[42rem]:flex'>
                                        <Avatar size='sm' aria-hidden='true'>
                                            <AvatarImage src={payer?.avatar} alt='' />
                                            <AvatarFallback>{payer?.name[0]}</AvatarFallback>
                                        </Avatar>
                                        <span>
                                            <span className='sr-only'>Paid by </span>
                                            {payer?.name}
                                        </span>
                                    </span>
                                    <span className='hidden text-right tabular-nums @min-[42rem]:block'>
                                        <span className='sr-only'>Total </span>
                                        {money(expense.amountMinor)}
                                    </span>
                                    <span className='hidden text-right tabular-nums @min-[42rem]:block'>
                                        <span className='sr-only'>Your share </span>
                                        {money(share)}
                                    </span>
                                    <span
                                        className={cn(
                                            'text-right font-semibold wrap-anywhere tabular-nums',
                                            change > 0
                                                ? 'text-primary'
                                                : change < 0
                                                  ? 'text-(--category-utilities)'
                                                  : 'text-muted-foreground',
                                        )}
                                    >
                                        <span className='sr-only'>Change to your balance </span>
                                        {effect}
                                    </span>
                                </span>
                            </AccordionTrigger>
                            <AccordionContent>
                                <div className='bg-muted/50 grid gap-3 rounded-lg p-4 @min-[36rem]:grid-cols-2 @min-[36rem]:gap-8'>
                                    <div className='space-y-1.5'>
                                        <p className='font-semibold'>
                                            {payer?.name} paid {money(expense.amountMinor)}
                                        </p>
                                        <p className='text-muted-foreground leading-relaxed'>
                                            {paid
                                                ? `You covered ${money(paid)} and your share was ${money(share)}.`
                                                : share
                                                  ? `Your share reduced your balance by ${money(share)}.`
                                                  : 'This expense didn’t change your balance.'}
                                        </p>
                                    </div>
                                    <dl className='grid gap-1.5'>
                                        {expense.shares.map(({ memberId, amountMinor }) => (
                                            <div
                                                key={memberId}
                                                className='flex flex-wrap justify-between gap-x-3'
                                            >
                                                <dt>
                                                    {members.get(memberId)?.name}
                                                    {memberId === data.currentMemberId && ' (you)'}
                                                </dt>
                                                <dd className='font-medium tabular-nums'>
                                                    {money(amountMinor)}
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    );
                })}
            </Accordion>
            {expenses.length > previewCount && (
                <div className='flex justify-center border-t pt-3'>
                    <Button
                        variant='ghost'
                        className='text-primary pointer-coarse:min-h-11'
                        aria-expanded={showAll}
                        aria-controls={expensesId}
                        onClick={() => setShowAll(!showAll)}
                    >
                        {showAll ? 'Show fewer expenses' : `Show all ${expenses.length} expenses`}
                        <ChevronDownIcon
                            aria-hidden='true'
                            className={showAll ? 'rotate-180' : ''}
                        />
                    </Button>
                </div>
            )}
        </>
    );
}
