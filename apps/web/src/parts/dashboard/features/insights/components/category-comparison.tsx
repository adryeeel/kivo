import { cn } from '@kivo/ui/lib/utils';
import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';

import { formatMoney } from '../../../helpers/finance';
import { categoryIcons } from '../../../const/navigation';
import type { Category, DashboardData } from '../../../helpers/finance';
import type { getSpendingInsights } from '../helpers/get-spending-insights';

interface Props {
    data: DashboardData;
    insights: ReturnType<typeof getSpendingInsights>;
    month: string;
    onCategorySelect: (category: Category) => void;
}

export function CategoryComparison({ data, month, insights, onCategorySelect }: Props) {
    const money = (amount: number) => formatMoney(amount, data.workspace);
    const { maximum, monthLabel, comparison, hasPrevious, previousLabel } = insights;

    return (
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
                        <span className='bg-primary h-2 w-4 rounded-full' aria-hidden='true' />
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
                        const selectCategory = () => onCategorySelect(name);

                        return (
                            <li key={name}>
                                <button
                                    type='button'
                                    aria-label={`Explore ${name} expenses`}
                                    onClick={selectCategory}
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
    );
}
