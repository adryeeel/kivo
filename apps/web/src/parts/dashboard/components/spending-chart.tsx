import {
    Area,
    XAxis,
    YAxis,
    AreaChart,
    ChartTooltip,
    CartesianGrid,
    ChartContainer,
    ChartTooltipContent,
} from '@kivo/ui/primitive/chart';

import type { Expense, DashboardData } from '../helpers/finance';
import { formatMoney, formatMonth, cumulativeSpending } from '../helpers/finance';

interface Props {
    expenses: Expense[];
    previous: Expense[];
    month: string;
    data: DashboardData;
}

export function SpendingChart({ data, month, expenses, previous }: Props) {
    const previousDate = new Date(`${month}-01T12:00:00Z`);
    previousDate.setUTCMonth(previousDate.getUTCMonth() - 1);
    const previousMonth = previousDate.toISOString().slice(0, 7);
    const currentSeries = cumulativeSpending(expenses, month);
    const previousSeries = cumulativeSpending(previous, previousMonth);
    const dayCount = currentSeries.length - 1;
    const lastDay = month === data.asOf.slice(0, 7) ? Number(data.asOf.slice(8)) : dayCount;
    const money = (amount: number) => formatMoney(amount, data.workspace);
    const date = (period: string, day: number) =>
        day === 0
            ? 'Start of month'
            : new Intl.DateTimeFormat(data.workspace.locale, {
                  day: 'numeric',
                  month: 'short',
                  timeZone: 'UTC',
              }).format(new Date(`${period}-${String(day).padStart(2, '0')}T12:00:00Z`));
    const points = currentSeries.map((amount, day) => ({
        current: day <= lastDay ? amount : null,
        previous: previousSeries[Math.min(day, previousSeries.length - 1)],
        label: `${date(month, day)}${previous.length > 0 && day > 0 ? ` / ${date(previousMonth, Math.min(day, previousSeries.length - 1))}` : ''}`,
    }));
    const config = {
        current: { color: 'var(--primary)', label: formatMonth(month, data.workspace.locale) },
        previous: {
            color: 'var(--muted-foreground)',
            label: formatMonth(previousMonth, data.workspace.locale),
        },
    };

    return (
        <figure
            aria-label={`Cumulative ${data.workspace.kind === 'personal' ? 'personal' : 'household'} spending. ${config.current.label}: ${money(currentSeries[lastDay])}. Previous month: ${money(previousSeries.at(-1) ?? 0)}.`}
        >
            <div className='text-muted-foreground mb-3 flex flex-wrap gap-x-5 gap-y-2 text-sm'>
                <span className='inline-flex items-center gap-2'>
                    <span className='bg-primary h-0.5 w-3' aria-hidden='true' />
                    {config.current.label}
                </span>
                {previous.length > 0 && (
                    <span className='inline-flex items-center gap-2'>
                        <span
                            className='border-muted-foreground w-3 border-t-2 border-dashed'
                            aria-hidden='true'
                        />
                        {config.previous.label}
                    </span>
                )}
            </div>
            <ChartContainer config={config} className='h-40 w-full sm:h-48'>
                <AreaChart
                    accessibilityLayer
                    aria-label='Daily spending'
                    data={points}
                    margin={{ top: 8, left: 8, right: 8, bottom: 8 }}
                    style={{ touchAction: 'pan-y pinch-zoom' }}
                >
                    <CartesianGrid vertical={false} strokeDasharray='3 5' />
                    <XAxis dataKey='label' hide />
                    <YAxis hide domain={[0, 'auto']} />
                    <ChartTooltip
                        filterNull={false}
                        isAnimationActive={false}
                        content={
                            <ChartTooltipContent
                                formatter={(value, name) => (
                                    <>
                                        <span className='text-muted-foreground'>
                                            {name === 'current'
                                                ? config.current.label
                                                : config.previous.label}
                                        </span>
                                        <span className='ml-auto font-medium tabular-nums'>
                                            {typeof value === 'number'
                                                ? money(value)
                                                : 'Not yet recorded'}
                                        </span>
                                    </>
                                )}
                            />
                        }
                    />
                    {previous.length > 0 && (
                        <Area
                            type='linear'
                            dataKey='previous'
                            stroke='var(--color-previous)'
                            strokeDasharray='5 6'
                            strokeWidth={2}
                            fill='none'
                            isAnimationActive={false}
                        />
                    )}
                    <Area
                        type='linear'
                        dataKey='current'
                        stroke='var(--color-current)'
                        strokeWidth={2.5}
                        fill='var(--color-current)'
                        fillOpacity={0.1}
                        isAnimationActive={false}
                    />
                </AreaChart>
            </ChartContainer>
            <div
                aria-hidden='true'
                className='text-muted-foreground mt-1 flex justify-between gap-2 text-sm'
            >
                <span>Start</span>
                <span>15</span>
                <span>{dayCount}</span>
            </div>
            <figcaption className='text-muted-foreground mt-3 text-sm'>
                <span className='hidden [@media(hover:none)]:inline'>Swipe across to explore.</span>
                <span className='[@media(hover:none)]:hidden'>
                    Hover to explore. Use arrow keys when focused.
                </span>
            </figcaption>
        </figure>
    );
}
