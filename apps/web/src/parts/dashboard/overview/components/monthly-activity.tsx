import { useState } from 'react';
import { formatMoney } from '@dashboard/utils/money';
import { formatMonth } from '@dashboard/utils/month';
import type { DashboardData, HouseholdShares } from '@dashboard/model';
import { getOverviewHistory } from '@dashboard/overview/helpers/get-overview-history';

import { cn } from '@kivo/ui/lib/utils';
import { ChartTooltipRow } from '@kivo/ui/internal/chart';
import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';
import {
    Bar,
    Area,
    Line,
    XAxis,
    YAxis,
    BarChart,
    ChartTooltip,
    ComposedChart,
    CartesianGrid,
    ChartContainer,
    ChartTooltipContent,
} from '@kivo/ui/primitive/chart';

interface Props {
    data: DashboardData;
    shares: HouseholdShares;
    month: string;
}

export function MonthlyActivity({ data, month, shares }: Props) {
    const [readout, setReadout] = useState<HTMLDivElement | null>(null);
    const isPersonal = data.workspace.kind === 'personal';
    const points = getOverviewHistory(data, shares, month);
    const selected = points.at(-1);
    const { workspace } = data;
    const money = (amount: number) => formatMoney(amount, workspace);
    const monthFormat = new Intl.DateTimeFormat(workspace.locale, {
        month: 'short',
        timeZone: 'UTC',
    });
    const shortMonth = (value: string) => monthFormat.format(new Date(`${value}-01T12:00:00Z`));
    const formatLabel = (value: unknown) =>
        typeof value === 'string' ? formatMonth(value, workspace.locale) : '';
    const Chart = isPersonal ? BarChart : ComposedChart;
    const config = {
        agreed: { color: 'var(--chart-1)', label: 'Agreed contributions' },
        income: { color: 'var(--chart-1)', label: 'Income after withholding' },
        spending: {
            color: 'var(--chart-2)',
            label: isPersonal ? 'Private + family share' : 'Total spent',
        },
    };

    return (
        <Card size='sm' variant='outline'>
            <CardHeader>
                <CardTitle as='h2'>
                    {isPersonal ? 'Income & spending' : 'Expense history'}
                </CardTitle>
                <CardDescription>
                    {isPersonal
                        ? 'After withholding, with your family share included in spending.'
                        : 'Monthly spending and agreed contributions.'}
                </CardDescription>
            </CardHeader>
            <CardContent className='@container flex min-w-0 flex-col gap-5'>
                {selected ? (
                    <>
                        {isPersonal && (
                            <div className='flex flex-col gap-1.5'>
                                <p className='text-muted-foreground text-sm'>
                                    Income less spending
                                </p>
                                <p className='font-heading text-3xl font-semibold tracking-tight tabular-nums'>
                                    {money((selected.income ?? 0) - selected.spending)}
                                </p>
                            </div>
                        )}
                        <figure
                            className={cn(
                                'w-full min-w-0',
                                isPersonal
                                    ? 'mx-auto max-w-md'
                                    : 'grid items-start gap-4 @min-[52rem]:grid-cols-[minmax(0,1fr)_19rem]',
                            )}
                            aria-label={
                                isPersonal
                                    ? 'Monthly income and spending'
                                    : 'Monthly spending and agreed contributions'
                            }
                        >
                            {isPersonal && (
                                <div className='text-muted-foreground mb-2 flex flex-wrap gap-x-4 gap-y-2 text-sm'>
                                    <span className='inline-flex items-center gap-2'>
                                        <span
                                            className='bg-chart-2 size-2 rounded-sm'
                                            aria-hidden='true'
                                        />
                                        Spending
                                    </span>
                                    <span className='inline-flex items-center gap-2'>
                                        <span
                                            className='bg-chart-1 size-2 rounded-sm'
                                            aria-hidden='true'
                                        />
                                        Income
                                    </span>
                                </div>
                            )}
                            <ChartContainer
                                config={config}
                                className={cn(
                                    'w-full min-w-0 [touch-action:pan-y_pinch-zoom]',
                                    isPersonal ? 'h-52' : 'h-56',
                                )}
                            >
                                <Chart
                                    accessibilityLayer
                                    aria-label={
                                        isPersonal
                                            ? 'Income and spending history'
                                            : 'Family expense history'
                                    }
                                    data={points}
                                    barGap={2}
                                    barCategoryGap='12%'
                                    margin={{
                                        top: 8,
                                        bottom: 0,
                                        left: isPersonal ? 4 : 16,
                                        right: isPersonal ? 4 : 16,
                                    }}
                                >
                                    <CartesianGrid vertical={false} strokeDasharray='3 5' />
                                    <XAxis
                                        dataKey='month'
                                        tickFormatter={shortMonth}
                                        tick={{ fill: 'var(--muted-foreground)' }}
                                        tickLine={false}
                                        axisLine={false}
                                        tickMargin={8}
                                        interval={isPersonal ? undefined : 0}
                                    />
                                    <YAxis hide domain={[0, 'auto']} />
                                    {isPersonal ? (
                                        <>
                                            <ChartTooltip
                                                isAnimationActive={false}
                                                content={
                                                    <ChartTooltipContent
                                                        formatter={(value, name) => (
                                                            <ChartTooltipRow
                                                                label={
                                                                    config[
                                                                        name as keyof typeof config
                                                                    ]?.label
                                                                }
                                                                value={
                                                                    typeof value === 'number'
                                                                        ? money(value)
                                                                        : 'No data'
                                                                }
                                                            />
                                                        )}
                                                        labelFormatter={formatLabel}
                                                    />
                                                }
                                            />
                                            {(['spending', 'income'] as const).map((key) => (
                                                <Bar
                                                    key={key}
                                                    dataKey={key}
                                                    fill={`var(--color-${key})`}
                                                    radius={[3, 3, 0, 0]}
                                                    isAnimationActive={false}
                                                />
                                            ))}
                                        </>
                                    ) : (
                                        <>
                                            {readout && (
                                                <ChartTooltip
                                                    active
                                                    defaultIndex={points.length - 1}
                                                    filterNull={false}
                                                    isAnimationActive={false}
                                                    portal={readout}
                                                    wrapperStyle={{ visibility: 'visible' }}
                                                    cursor={{
                                                        strokeDasharray: '3 3',
                                                        stroke: 'var(--border)',
                                                    }}
                                                    content={({ label }) => {
                                                        const activeMonth =
                                                            typeof label === 'string'
                                                                ? label
                                                                : selected.month;
                                                        const point = points.find(
                                                            (entry) => entry.month === activeMonth,
                                                        );
                                                        return (
                                                            <MonthlySpendingReadout
                                                                month={formatLabel(activeMonth)}
                                                                point={point}
                                                                money={money}
                                                            />
                                                        );
                                                    }}
                                                />
                                            )}
                                            <Area
                                                dataKey='spending'
                                                fill='var(--color-spending)'
                                                fillOpacity={0.14}
                                                stroke='var(--color-spending)'
                                                strokeWidth={2.5}
                                                dot={{
                                                    r: 3,
                                                    strokeWidth: 0,
                                                    fill: 'var(--color-spending)',
                                                }}
                                                activeDot={{ r: 5 }}
                                                isAnimationActive={false}
                                            />
                                            <Line
                                                dataKey='agreed'
                                                stroke='var(--color-agreed)'
                                                strokeWidth={2}
                                                strokeDasharray='5 4'
                                                dot={{
                                                    r: 3,
                                                    strokeWidth: 0,
                                                    fill: 'var(--color-agreed)',
                                                }}
                                                activeDot={{ r: 5 }}
                                                isAnimationActive={false}
                                            />
                                        </>
                                    )}
                                </Chart>
                            </ChartContainer>
                            {!isPersonal && (
                                <div
                                    ref={setReadout}
                                    className='min-w-0 @min-[52rem]:col-start-2 @min-[52rem]:row-span-2 @min-[52rem]:row-start-1'
                                />
                            )}
                            <figcaption
                                className={cn(
                                    'text-muted-foreground text-sm leading-6',
                                    isPersonal && 'mt-2',
                                )}
                            >
                                {isPersonal
                                    ? 'Before debt and tax payments.'
                                    : 'Swipe, hover, or use the arrow keys to explore months.'}
                            </figcaption>
                            <ul className='sr-only'>
                                {points.map((point) => (
                                    <li key={point.month}>
                                        {formatLabel(point.month)}:{' '}
                                        {point.recurring === undefined
                                            ? `spending ${money(point.spending)}, income ${money(point.income)}`
                                            : `total spent ${money(point.spending)}, recurring bills ${money(point.recurring)}, one-off expenses ${money(point.oneOff)}, agreed contributions ${point.agreed === null ? 'not set' : money(point.agreed)}`}
                                        .
                                    </li>
                                ))}
                            </ul>
                        </figure>
                    </>
                ) : (
                    <p className='text-muted-foreground text-sm'>
                        No recorded history for this period.
                    </p>
                )}
            </CardContent>
        </Card>
    );
}

interface ReadoutProps {
    month: string;
    point?: ReturnType<typeof getOverviewHistory>[number];
    money: (amount: number) => string;
}

function MonthlySpendingReadout({ month, point, money }: ReadoutProps) {
    const agreed = point?.agreed;
    return (
        // Announce the full readout, which contains definition lists.
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
        <div role='status' className='bg-muted/45 grid gap-2.5 rounded-lg border p-3 text-sm'>
            <p className='font-medium'>{month}</p>
            <dl className='grid grid-cols-2 gap-x-3 gap-y-1'>
                <div className='row-span-2 grid min-w-0 grid-rows-subgrid'>
                    <dt className='text-muted-foreground flex items-center gap-1.5'>
                        <span
                            className='border-chart-2 w-3 shrink-0 border-t-2'
                            aria-hidden='true'
                        />
                        Total spent
                    </dt>
                    <dd className='font-semibold tabular-nums'>
                        {point ? money(point.spending) : 'No data'}
                    </dd>
                </div>
                <div className='row-span-2 grid min-w-0 grid-rows-subgrid'>
                    <dt className='text-muted-foreground flex items-center gap-1.5'>
                        <span
                            className='border-chart-1 w-3 shrink-0 border-t-2 border-dashed'
                            aria-hidden='true'
                        />
                        Agreed contributions
                    </dt>
                    <dd className='font-semibold tabular-nums'>
                        {agreed === undefined ? '—' : agreed === null ? 'Not set' : money(agreed)}
                    </dd>
                </div>
            </dl>
            <dl className='grid grid-cols-2 gap-x-3 gap-y-1 border-t pt-2.5'>
                {(
                    [
                        ['Recurring bills', point?.recurring],
                        ['One-off expenses', point?.oneOff],
                    ] as const
                ).map(([label, amount]) => (
                    <div className='row-span-2 grid min-w-0 grid-rows-subgrid' key={label}>
                        <dt className='text-muted-foreground'>{label}</dt>
                        <dd className='tabular-nums'>
                            {amount === undefined ? '—' : money(amount)}
                        </dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}
