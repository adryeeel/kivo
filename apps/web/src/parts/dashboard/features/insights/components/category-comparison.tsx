import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';

import { formatMoney } from '../../../helpers/finance';
import { categoryIcons } from '../../../const/navigation';
import type { Category, DashboardData } from '../../../helpers/finance';
import type { getSpendingInsights } from '../helpers/get-spending-insights';

import { SpendingChangeBadge } from './spending-change-badge';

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
                        ? 'Choose a category to see its expenses.'
                        : 'No earlier month available.'}
                    {hasPrevious && month === data.asOf.slice(0, 7) && ' Month in progress.'}
                </CardDescription>
            </CardHeader>
            <CardContent className='@container flex min-w-0 flex-col gap-4'>
                <div className='text-muted-foreground flex flex-wrap gap-x-4 gap-y-1.5 text-sm'>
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
                <ul className='grid @lg:grid-cols-2 @lg:gap-x-6'>
                    {comparison.map(({ name, amount, previous }) => {
                        const Icon = categoryIcons[name];
                        const selectCategory = () => onCategorySelect(name);

                        return (
                            <li key={name} className='min-w-0 border-t'>
                                <button
                                    type='button'
                                    aria-label={`Explore ${name} expenses`}
                                    onClick={selectCategory}
                                    className='group/category focus-visible:outline-ring flex h-full w-full min-w-0 cursor-pointer flex-col gap-2 rounded-sm py-3 text-left outline-offset-2'
                                >
                                    <span className='flex w-full flex-wrap items-center justify-between gap-2 text-sm'>
                                        <span className='flex items-center gap-2 font-medium'>
                                            <Icon
                                                className='text-muted-foreground size-4 shrink-0'
                                                aria-hidden='true'
                                            />
                                            <span className='underline-offset-4 group-hover/category:underline'>
                                                {name}
                                            </span>
                                        </span>
                                        {hasPrevious && (
                                            <SpendingChangeBadge
                                                current={amount}
                                                previous={previous}
                                                comparisonPeriod={previousLabel}
                                                formatDifference={money}
                                            />
                                        )}
                                    </span>
                                    <span className='grid w-full grid-cols-[minmax(0,1fr)_min(34%,6.5rem)] items-center gap-x-3 gap-y-1'>
                                        <span
                                            className='bg-muted h-1.5 overflow-hidden rounded-full'
                                            aria-hidden='true'
                                        >
                                            <span
                                                className='bg-primary block h-full rounded-full'
                                                style={{
                                                    width: `${(amount / maximum) * 100}%`,
                                                }}
                                            />
                                        </span>
                                        <span className='text-right text-sm font-medium wrap-anywhere tabular-nums'>
                                            <span className='sr-only'>{monthLabel}: </span>
                                            {money(amount)}
                                        </span>
                                        {hasPrevious && (
                                            <>
                                                <span
                                                    className='bg-muted h-1.5 overflow-hidden rounded-full'
                                                    aria-hidden='true'
                                                >
                                                    <span
                                                        className='bg-muted-foreground/40 block h-full rounded-full'
                                                        style={{
                                                            width: `${(previous / maximum) * 100}%`,
                                                        }}
                                                    />
                                                </span>
                                                <span className='text-muted-foreground text-right text-sm wrap-anywhere tabular-nums'>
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
