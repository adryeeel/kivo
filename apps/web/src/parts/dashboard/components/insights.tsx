import { cn } from '@kivo/ui/lib/utils';
import { Empty, EmptyTitle, EmptyHeader, EmptyDescription } from '@kivo/ui/primitive/empty';
import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';

import { categoryIcons } from '../const/navigation';
import { categories, formatMoney, formatMonth } from '../helpers/finance';
import type { Expense, Category, DashboardData } from '../helpers/finance';

interface Props {
    data: DashboardData;
    month: string;
    previousMonth: string;
    expenses: Expense[];
    previousExpenses: Expense[];
    onCategorySelect: (category: Category) => void;
}

export function Insights({
    data,
    month,
    expenses,
    previousMonth,
    previousExpenses,
    onCategorySelect,
}: Props) {
    const money = (amount: number) => formatMoney(amount, data.workspace);
    const total = expenses.reduce((sum, expense) => sum + expense.amountMinor, 0);
    const previousTotal = previousExpenses.reduce((sum, expense) => sum + expense.amountMinor, 0);
    const hasPrevious = data.months.some((item) => item.value === previousMonth);
    const monthLabel = formatMonth(month, data.workspace.locale);
    const previousLabel = formatMonth(previousMonth, data.workspace.locale);
    const comparison = categories
        .map((name) => {
            const amount = expenses
                .filter((expense) => expense.category === name)
                .reduce((sum, expense) => sum + expense.amountMinor, 0);
            const previous = previousExpenses
                .filter((expense) => expense.category === name)
                .reduce((sum, expense) => sum + expense.amountMinor, 0);

            return { name, amount, previous, change: amount - previous };
        })
        .filter((item) => item.amount > 0 || item.previous > 0)
        .toSorted((a, b) => Math.abs(b.change) - Math.abs(a.change) || b.amount - a.amount);
    const maximum = Math.max(1, ...comparison.flatMap((item) => [item.amount, item.previous]));
    const largest = expenses.toSorted((a, b) => b.amountMinor - a.amountMinor)[0];
    const leadingCategory = comparison.toSorted((a, b) => b.amount - a.amount)[0];

    if (expenses.length === 0) {
        return (
            <Card size='sm' variant='outline'>
                <CardContent>
                    <Empty>
                        <EmptyHeader>
                            <EmptyTitle>No spending to explore yet</EmptyTitle>
                            <EmptyDescription>
                                Add an expense or choose another month to see your spending
                                patterns.
                            </EmptyDescription>
                        </EmptyHeader>
                    </Empty>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className='flex min-w-0 flex-col gap-5'>
            <Card size='sm' variant='outline'>
                <CardHeader>
                    <CardDescription>
                        {data.workspace.kind === 'personal'
                            ? 'Private expenses only'
                            : 'Shared expenses'}
                    </CardDescription>
                    <CardTitle>
                        <h2>This month</h2>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <dl className='grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-6 sm:grid-cols-3'>
                        <div className='col-span-full flex flex-col gap-1.5 sm:col-span-1'>
                            <dt className='text-muted-foreground text-sm'>Spent</dt>
                            <dd className='font-heading text-3xl font-semibold tracking-tight tabular-nums'>
                                {money(total)}
                            </dd>
                            <dd className='text-muted-foreground text-sm'>
                                {hasPrevious
                                    ? total === previousTotal
                                        ? `Same as ${previousLabel}`
                                        : `${money(Math.abs(total - previousTotal))} ${total < previousTotal ? 'less' : 'more'} than ${previousLabel}`
                                    : 'No earlier month available'}
                            </dd>
                        </div>
                        <div className='flex flex-col gap-1.5'>
                            <dt className='text-muted-foreground text-sm'>Average expense</dt>
                            <dd className='font-heading text-xl font-semibold tracking-tight tabular-nums'>
                                {money(Math.round(total / expenses.length))}
                            </dd>
                            <dd className='text-muted-foreground text-sm'>
                                {expenses.length} expenses
                            </dd>
                        </div>
                        <div className='flex flex-col gap-1.5'>
                            <dt className='text-muted-foreground text-sm'>Largest category</dt>
                            <dd className='font-heading text-xl font-semibold tracking-tight'>
                                {leadingCategory.name}
                            </dd>
                            <dd className='text-muted-foreground text-sm'>
                                {Math.round((leadingCategory.amount / total) * 100)}% of spending
                            </dd>
                        </div>
                    </dl>
                </CardContent>
            </Card>
            <div className='grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_18.5rem]'>
                <Card size='sm' variant='outline'>
                    <CardHeader>
                        <CardTitle>
                            <h2>Category changes</h2>
                        </CardTitle>
                        <CardDescription>
                            {hasPrevious
                                ? `${monthLabel} vs ${previousLabel}. Choose a category.`
                                : `${monthLabel}. No earlier month available.`}
                            {month === data.asOf.slice(0, 7) && ' Month in progress.'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className='flex min-w-0 flex-col gap-4'>
                        <div className='text-muted-foreground flex flex-wrap gap-x-5 gap-y-2 text-sm'>
                            <span className='flex items-center gap-2'>
                                <span
                                    className='bg-primary h-2 w-4 rounded-full'
                                    aria-hidden='true'
                                />
                                {monthLabel}
                            </span>
                            {hasPrevious && (
                                <span className='flex items-center gap-2'>
                                    <span
                                        className='bg-muted-foreground/40 h-2 w-4 rounded-full'
                                        aria-hidden='true'
                                    />
                                    {previousLabel}
                                </span>
                            )}
                        </div>
                        <ul className='divide-y'>
                            {comparison.map(({ name, amount, change, previous }) => {
                                const Icon = categoryIcons[name];

                                return (
                                    <li key={name}>
                                        <button
                                            type='button'
                                            aria-label={`Explore ${name} expenses`}
                                            onClick={() => onCategorySelect(name)}
                                            className='hover:bg-muted/50 active:bg-muted focus-visible:outline-ring -mx-2 flex w-[calc(100%+1rem)] min-w-0 flex-col gap-3 rounded-md px-2 py-4 text-left outline-offset-2'
                                        >
                                            <span className='flex w-full flex-wrap items-center justify-between gap-2 text-sm'>
                                                <span className='flex items-center gap-2 font-medium'>
                                                    <Icon
                                                        className='text-muted-foreground size-4 shrink-0'
                                                        aria-hidden='true'
                                                    />
                                                    {name}
                                                </span>
                                                <span
                                                    className={cn(
                                                        'tabular-nums',
                                                        hasPrevious && change < 0
                                                            ? 'text-primary'
                                                            : 'text-muted-foreground',
                                                    )}
                                                >
                                                    {hasPrevious
                                                        ? change === 0
                                                            ? 'No change'
                                                            : `${money(Math.abs(change))} ${change < 0 ? 'less' : 'more'}`
                                                        : money(amount)}
                                                </span>
                                            </span>
                                            <span className='grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2'>
                                                <span
                                                    className='bg-muted h-2 overflow-hidden rounded-full'
                                                    aria-hidden='true'
                                                >
                                                    <span
                                                        className='bg-primary block h-full rounded-full'
                                                        style={{
                                                            width: `${(amount / maximum) * 100}%`,
                                                        }}
                                                    />
                                                </span>
                                                <span className='text-sm font-medium tabular-nums'>
                                                    <span className='sr-only'>{monthLabel}: </span>
                                                    {money(amount)}
                                                </span>
                                                {hasPrevious && (
                                                    <>
                                                        <span
                                                            className='bg-muted h-2 overflow-hidden rounded-full'
                                                            aria-hidden='true'
                                                        >
                                                            <span
                                                                className='bg-muted-foreground/40 block h-full rounded-full'
                                                                style={{
                                                                    width: `${(previous / maximum) * 100}%`,
                                                                }}
                                                            />
                                                        </span>
                                                        <span className='text-muted-foreground text-sm tabular-nums'>
                                                            <span className='sr-only'>
                                                                {previousLabel}:{' '}
                                                            </span>
                                                            {money(previous)}
                                                        </span>
                                                    </>
                                                )}
                                            </span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </CardContent>
                </Card>
                <Card size='sm' variant='outline'>
                    <CardHeader>
                        <CardTitle>
                            <h2>Biggest expense</h2>
                        </CardTitle>
                        <CardDescription>
                            The single payment with the most weight this month.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className='flex flex-col gap-4'>
                        <div className='flex flex-col gap-2'>
                            <p className='font-medium'>{largest.description}</p>
                            <p className='font-heading text-xl font-semibold tracking-tight tabular-nums'>
                                {money(largest.amountMinor)}
                            </p>
                            <p className='text-muted-foreground text-sm'>
                                {Math.round((largest.amountMinor / total) * 100)}% of spending ·{' '}
                                {largest.category}
                            </p>
                        </div>
                        <p className='text-muted-foreground border-t pt-4 text-sm leading-6'>
                            {data.workspace.kind === 'personal'
                                ? 'These insights cover your private expense ledger. Your budget also includes your share of family expenses.'
                                : 'These insights show the full family payments. Your individual share is shown in Overview.'}
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
