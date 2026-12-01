import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';
import {
    Bar,
    XAxis,
    YAxis,
    BarChart,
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
    const comparison = isPersonal ? 'income' : 'agreed';
    const config = {
        agreed: { color: 'var(--chart-1)', label: 'Agreed contributions' },
        income: { color: 'var(--chart-1)', label: 'Income after withholding' },
        spending: {
            color: 'var(--chart-2)',
            label: isPersonal ? 'Private + family share' : 'Total spent',
        },
    };

    const formatTooltip = (
        value: unknown,
        name: unknown,
        _item: unknown,
        _index: number,
        entry: unknown,
    ) => {
        const label = config[name as keyof typeof config]?.label;
        const amount =
            typeof value === 'number' ? money(value) : name === 'spending' ? 'No data' : 'Not set';
        const point =
            typeof entry === 'object' && entry && 'month' in entry
                ? points.find(({ month }) => month === entry.month)
                : undefined;

        if (name !== 'spending' || point?.recurring === undefined) {
            return <ChartTooltipRow label={label} value={amount} />;
        }

        return (
            <span className='grid w-full gap-1.5'>
                <span className='flex gap-3'>
                    <ChartTooltipRow label={label} value={amount} />
                </span>
                <span className='flex gap-3 pl-2 text-xs'>
                    <ChartTooltipRow label='Recurring bills' value={money(point.recurring)} />
                </span>
                <span className='flex gap-3 pl-2 text-xs'>
                    <ChartTooltipRow label='One-off expenses' value={money(point.oneOff)} />
                </span>
            </span>
        );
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
                            className={isPersonal ? undefined : 'mx-auto w-full max-w-xl'}
                            aria-label={
                                isPersonal
                                    ? 'Monthly income and spending'
                                    : 'Monthly spending and agreed contributions'
                            }
                        >
                            <div className='text-muted-foreground mb-2 flex flex-wrap gap-x-4 gap-y-2 text-sm'>
                                <span className='inline-flex items-center gap-2'>
                                    <span
                                        className='bg-chart-2 size-2 rounded-sm'
                                        aria-hidden='true'
                                    />
                                    {isPersonal ? 'Spending' : config.spending.label}
                                </span>
                                <span className='inline-flex items-center gap-2'>
                                    <span
                                        className='bg-chart-1 size-2 rounded-sm'
                                        aria-hidden='true'
                                    />
                                    {isPersonal ? 'Income' : config.agreed.label}
                                </span>
                            </div>
                            <ChartContainer
                                config={config}
                                className='h-52 w-full [touch-action:pan-y_pinch-zoom]'
                            >
                                <BarChart
                                    accessibilityLayer
                                    aria-label={
                                        isPersonal
                                            ? 'Income and spending history'
                                            : 'Family expense history'
                                    }
                                    data={plotPoints}
                                    barGap={4}
                                    margin={{ top: 8, left: 8, right: 8, bottom: 0 }}
                                >
                                    <CartesianGrid vertical={false} strokeDasharray='3 5' />
                                    <XAxis
                                        dataKey='month'
                                        tickFormatter={shortMonth}
                                        tickLine={false}
                                        axisLine={false}
                                        tickMargin={8}
                                        interval={isPersonal ? undefined : 0}
                                    />
                                    <YAxis hide domain={[0, 'auto']} />
                                    <ChartTooltip
                                        filterNull={false}
                                        isAnimationActive={false}
                                        content={
                                            <ChartTooltipContent
                                                formatter={formatTooltip}
                                                labelFormatter={formatLabel}
                                            />
                                        }
                                    />
                                    <Bar
                                        dataKey='spending'
                                        fill='var(--color-spending)'
                                        radius={[3, 3, 0, 0]}
                                        maxBarSize={32}
                                        isAnimationActive={false}
                                    />
                                    <Bar
                                        dataKey={comparison}
                                        fill={`var(--color-${comparison})`}
                                        radius={[3, 3, 0, 0]}
                                        maxBarSize={32}
                                        isAnimationActive={false}
                                    />
                                </BarChart>
                            </ChartContainer>
                            <figcaption className='text-muted-foreground mt-2 text-sm leading-6'>
                                {isPersonal
                                    ? 'Before debt and tax payments.'
                                    : 'Explore a month for the spending breakdown.'}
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
