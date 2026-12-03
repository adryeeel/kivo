import type { Route } from 'next';

import { Card, CardContent } from '@kivo/ui/primitive/card';
import { Empty, EmptyTitle, EmptyHeader, EmptyDescription } from '@kivo/ui/primitive/empty';

import type { Category, DashboardData } from '../helpers/finance';

import { SpendingTrend } from './components/spending-trend';
import { LargestExpense } from './components/largest-expense';
import { SpendingSummary } from './components/spending-summary';
import { getSpendingInsights } from './helpers/get-spending-insights';
import { CategoryComparison } from './components/category-comparison';

interface Props {
    data: DashboardData;
    month: string;
    categoryHref: (category: Category) => Route;
}

export function Insights({ data, month, categoryHref }: Props) {
    const insights = getSpendingInsights(data, month);

    if (insights.count === 0) {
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
            <SpendingSummary data={data} insights={insights} />
            <SpendingTrend data={data} month={month} />
            <div className='grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_18.5rem]'>
                <CategoryComparison
                    data={data}
                    month={month}
                    insights={insights}
                    categoryHref={categoryHref}
                />
                <LargestExpense data={data} insights={insights} />
            </div>
        </div>
    );
}
