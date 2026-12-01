import { useState } from 'react';

import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';
import {
    Bar,
    Line,
    XAxis,
    YAxis,
    BarChart,
    LineChart,
    ChartTooltip,
    CartesianGrid,
    ChartContainer,
    ChartTooltipContent,
} from '@kivo/ui/primitive/chart';

import type { DashboardData } from '../../../helpers/finance';
import { getOverviewHistory } from '../helpers/get-overview-history';
import { ChartTooltipRow } from '../../../components/chart-tooltip-row';
import { shiftMonth, formatMoney, formatMonth } from '../../../helpers/finance';

interface Props {
    data: DashboardData;
    family: DashboardData;
    month: string;
}

export function MonthlyActivity({ data, month, family }: Props) {
    const [readout, setReadout] = useState<HTMLDivElement | null>(null);
    const isPersonal = data.workspace.kind === 'personal';
    const points = getOverviewHistory(data, family, month);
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
    const plotPoints =
        !isPersonal && selected
            ? Array.from({ length: 6 }, (_, index) => {
                  const month = shiftMonth(selected.month, index - 5);
                  return (
                      points.find((point) => point.month === month) ?? {
                          month,
                          agreed: null,
                          spending: null,
                      }
                  );
              })
            : points;
    const Chart = isPersonal ? BarChart : LineChart;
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
            <CardContent className='flex min-w-0 flex-col gap-5'>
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
                            className={`mx-auto w-full ${isPersonal ? 'max-w-md' : 'max-w-xl'}`}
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
                                className='h-52 w-full [touch-action:pan-y_pinch-zoom]'
                            >
                                <Chart
                                    accessibilityLayer
                                    aria-label={
                                        isPersonal
                                            ? 'Income and spending history'
                                            : 'Family expense history'
                                    }
                                    data={plotPoints}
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
                                                    defaultIndex={plotPoints.length - 1}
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
                                            <Line
                                                dataKey='spending'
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
                            {!isPersonal && <div ref={setReadout} />}
                            <figcaption className='text-muted-foreground mt-2 text-sm leading-6'>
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
