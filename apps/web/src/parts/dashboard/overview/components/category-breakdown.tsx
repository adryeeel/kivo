import type { Route } from 'next';
import { categoryIcons } from '@dashboard/routes';
import { categoryStyle } from '@dashboard/expenses';
import { formatMoney } from '@dashboard/utils/money';
import { DashboardLink } from '@dashboard/navigation';
import type { Category, DashboardData } from '@dashboard/model';

import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';

interface Props {
    data: DashboardData;
    breakdown: { name: Category; amount: number }[];
    total: number;
    categoryHref: (category: Category) => Route;
}

export function CategoryBreakdown({ data, total, breakdown, categoryHref }: Props) {
    const money = (amount: number) => formatMoney(amount, data.workspace);

    return (
        <Card size='sm' variant='outline'>
            <CardHeader>
                <CardTitle as='h2'>By category</CardTitle>
                <CardDescription>Select a category to see expenses.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className='grid gap-1'>
                    {breakdown.map(({ name, amount }) => {
                        const Icon = categoryIcons[name];

                        return (
                            <DashboardLink
                                href={categoryHref(name)}
                                key={name}
                                style={categoryStyle(name)}
                                className='hover:bg-muted focus-visible:outline-ring -mx-1.5 flex min-w-0 items-center gap-2.5 rounded-lg px-1.5 py-2 text-left outline-offset-2 [@media(pointer:coarse)]:min-h-11'
                            >
                                <Icon
                                    className='size-8 shrink-0 rounded-lg bg-current/10 p-1.5 text-(color:--expense-category)'
                                    aria-hidden='true'
                                />
                                <span className='flex min-w-0 flex-1 flex-col gap-2'>
                                    <span className='grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-1 text-sm'>
                                        <span>{name}</span>
                                        <span className='flex gap-2 font-medium tabular-nums'>
                                            <span>{money(amount)}</span>
                                            <span className='text-muted-foreground w-10 text-right font-normal'>
                                                {total > 0 ? Math.round((amount / total) * 100) : 0}
                                                %
                                            </span>
                                        </span>
                                    </span>
                                    <span className='bg-muted h-1.5 w-full overflow-hidden rounded-full'>
                                        <span
                                            className='block h-full rounded-full bg-(--expense-category)'
                                            style={{
                                                width: `${total > 0 ? (amount / total) * 100 : 0}%`,
                                            }}
                                        />
                                    </span>
                                </span>
                            </DashboardLink>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}
