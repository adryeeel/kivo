import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';

import { formatMoney } from '../../../helpers/finance';
import type { DashboardData } from '../../../helpers/finance';
import type { getSpendingInsights } from '../helpers/get-spending-insights';

import { SpendingChangeBadge } from './spending-change-badge';

interface Props {
    data: DashboardData;
    insights: ReturnType<typeof getSpendingInsights>;
}

export function SpendingSummary({ data, insights }: Props) {
    const money = (amount: number) => formatMoney(amount, data.workspace);
    const { total, count, hasPrevious, previousTotal, previousLabel, leadingCategory } = insights;
    if (!leadingCategory) return null;

    return (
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
                        <dd className='flex flex-wrap items-center gap-x-3 gap-y-2'>
                            <span className='font-heading text-3xl font-semibold tracking-tight tabular-nums'>
                                {money(total)}
                            </span>
                            {hasPrevious && (
                                <SpendingChangeBadge
                                    current={total}
                                    previous={previousTotal}
                                    comparisonPeriod={previousLabel}
                                    formatDifference={money}
                                />
                            )}
                        </dd>
                    </div>
                    <div className='flex flex-col gap-1.5'>
                        <dt className='text-muted-foreground text-sm'>Average expense</dt>
                        <dd className='font-heading text-xl font-semibold tracking-tight tabular-nums'>
                            {money(Math.round(total / count))}
                        </dd>
                        <dd className='text-muted-foreground text-sm'>{count} expenses</dd>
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
    );
}
