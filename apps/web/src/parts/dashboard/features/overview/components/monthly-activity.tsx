import { cn } from '@kivo/ui/lib/utils';
import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';
import {
    Bar,
    Area,
    Line,
    XAxis,
    YAxis,
    ChartTooltip,
    ComposedChart,
    CartesianGrid,
    ChartContainer,
    ChartTooltipContent,
} from '@kivo/ui/primitive/chart';

import type { DashboardData } from '../../../helpers/finance';
import { formatMoney, formatMonth } from '../../../helpers/finance';
import { ChartTooltipRow } from '../../../components/chart-tooltip-row';
import { SpendingChangeBadge } from '../../insights/components/spending-change-badge';
import { getOverviewHistory, getRollingSpending } from '../helpers/get-overview-history';

interface Props {
    data: DashboardData;
    family: DashboardData;
    month: string;
}

export function MonthlyActivity({ data, month, family }: Props) {
    const isPersonal = data.workspace.kind === 'personal';
    const hasBillPlan = !isPersonal && data.recurringBills !== undefined;
    const points = getOverviewHistory(data, family, month);
    const selected = points.at(-1);
    const money = (amount: number) => formatMoney(amount, data.workspace);
    const shortMonth = (value: string) =>
        new Intl.DateTimeFormat(data.workspace.locale, { month: 'short', timeZone: 'UTC' }).format(
            new Date(`${value}-01T12:00:00Z`),
        );
    const end = new Date(`${month}-01T12:00:00Z`);
    end.setUTCMonth(end.getUTCMonth() + 1, 0);
    const through =
        end.toISOString().slice(0, 10) < data.asOf ? end.toISOString().slice(0, 10) : data.asOf;
    const rolling = getRollingSpending(data.expenses, through);
    const config = {
        billsPaid: { label: 'Bills paid', color: 'var(--chart-2)' },
        oneOff: { color: 'var(--chart-1)', label: 'One-off expenses' },
        income: { color: 'var(--chart-1)', label: 'Income after withholding' },
        spending: {
            color: 'var(--chart-2)',
            label: isPersonal ? 'Private + family share' : 'Family expenses',
        },
        budget: {
            color: 'var(--muted-foreground)',
            label: hasBillPlan ? 'Recurring bill plan' : 'Monthly budget',
        },
    };
    const formatTooltip = (value: unknown, name: unknown) => (
        <ChartTooltipRow
            label={config[name as keyof typeof config]?.label}
            value={typeof value === 'number' ? money(value) : 'Not recorded'}
        />
    );
    const formatLabel = (value: unknown) =>
        typeof value === 'string' ? formatMonth(value, data.workspace.locale) : '';

    return (
        <Card size='sm' variant='outline'>
            <CardHeader>
                <CardTitle as='h2'>
                    {isPersonal ? 'Income & spending' : 'Expense history'}
                </CardTitle>
                <CardDescription>
                    {isPersonal
                        ? 'After withholding, with your family share included in spending.'
                        : hasBillPlan
                          ? 'Track recorded bill payments and one-off expenses by month.'
                          : 'Recorded spending against the household budget.'}
                </CardDescription>
            </CardHeader>
            <CardContent className='flex min-w-0 flex-col gap-7'>
                {selected ? (
                    <>
                        <div className='flex flex-col gap-1.5'>
                            <p className='text-muted-foreground text-sm'>
                                {isPersonal ? 'Income less spending' : 'Last 30 days'}
                            </p>
                            <div className='flex flex-wrap items-center gap-x-3 gap-y-2'>
                                <p className='font-heading text-3xl font-semibold tracking-tight tabular-nums'>
                                    {money(
                                        isPersonal
                                            ? selected.income - selected.spending
                                            : rolling.current,
                                    )}
                                </p>
                                {!isPersonal && (
                                    <SpendingChangeBadge
                                        current={rolling.current}
                                        previous={rolling.previous}
                                        comparisonPeriod='the previous 30 days'
                                    />
                                )}
                            </div>
                        </div>
                        <figure
                            aria-label={
                                isPersonal
                                    ? 'Monthly income and spending'
                                    : hasBillPlan
                                      ? 'Monthly bills and one-off expenses'
                                      : 'Monthly family expenses and budget'
                            }
                        >
                            <div className='text-muted-foreground mb-3 flex flex-wrap gap-x-4 gap-y-2 text-sm'>
                                <span className='inline-flex items-center gap-2'>
                                    <span
                                        className={cn(
                                            'bg-chart-2',
                                            isPersonal ? 'size-2 rounded-sm' : 'h-0.5 w-3',
                                        )}
                                        aria-hidden='true'
                                    />
                                    {hasBillPlan ? config.billsPaid.label : 'Spending'}
                                </span>
                                {isPersonal ? (
                                    <span className='inline-flex items-center gap-2'>
                                        <span
                                            className='bg-chart-1 size-2 rounded-sm'
                                            aria-hidden='true'
                                        />
                                        Income
                                    </span>
                                ) : (
                                    <span className='inline-flex items-center gap-2'>
                                        <span
                                            className='border-muted-foreground w-3 border-t-2 border-dashed'
                                            aria-hidden='true'
                                        />
                                        {hasBillPlan ? config.budget.label : 'Budget'}
                                    </span>
                                )}
                                {hasBillPlan && (
                                    <span className='inline-flex items-center gap-2'>
                                        <span
                                            className='bg-chart-1 size-2 rounded-sm'
                                            aria-hidden='true'
                                        />
                                        {config.oneOff.label}
                                    </span>
                                )}
                            </div>
                            <ChartContainer config={config} className='h-52 w-full'>
                                <ComposedChart
                                    accessibilityLayer
                                    aria-label={
                                        isPersonal
                                            ? 'Income and spending history'
                                            : 'Family expense history'
                                    }
                                    data={points}
                                    margin={{ top: 12, left: 16, right: 16, bottom: 8 }}
                                    style={{ touchAction: 'pan-y pinch-zoom' }}
                                >
                                    <CartesianGrid vertical={false} strokeDasharray='3 5' />
                                    <XAxis dataKey='month' hide />
                                    <YAxis hide domain={[0, 'auto']} />
                                    <ChartTooltip
                                        isAnimationActive={false}
                                        content={
                                            <ChartTooltipContent
                                                formatter={formatTooltip}
                                                labelFormatter={formatLabel}
                                            />
                                        }
                                    />
                                    {isPersonal ? (
                                        <>
                                            <Bar
                                                dataKey='income'
                                                fill='var(--color-income)'
                                                radius={[4, 4, 0, 0]}
                                                maxBarSize={40}
                                                isAnimationActive={false}
                                            />
                                            <Bar
                                                dataKey='spending'
                                                fill='var(--color-spending)'
                                                radius={[4, 4, 0, 0]}
                                                maxBarSize={40}
                                                isAnimationActive={false}
                                            />
                                        </>
                                    ) : (
                                        <>
                                            {hasBillPlan && (
                                                <Bar
                                                    dataKey='oneOff'
                                                    fill='var(--color-oneOff)'
                                                    radius={[4, 4, 0, 0]}
                                                    maxBarSize={24}
                                                    isAnimationActive={false}
                                                />
                                            )}
                                            <Area
                                                type='monotone'
                                                dataKey={hasBillPlan ? 'billsPaid' : 'spending'}
                                                stroke={
                                                    hasBillPlan
                                                        ? 'var(--color-billsPaid)'
                                                        : 'var(--color-spending)'
                                                }
                                                fill={
                                                    hasBillPlan
                                                        ? 'var(--color-billsPaid)'
                                                        : 'var(--color-spending)'
                                                }
                                                fillOpacity={0.12}
                                                strokeWidth={2.5}
                                                dot={{ r: 3 }}
                                                isAnimationActive={false}
                                            />
                                            <Line
                                                type='linear'
                                                dataKey='budget'
                                                stroke='var(--color-budget)'
                                                strokeDasharray='5 5'
                                                strokeWidth={2}
                                                dot={points.length === 1}
                                                isAnimationActive={false}
                                            />
                                        </>
                                    )}
                                </ComposedChart>
                            </ChartContainer>
                            <div
                                className={cn(
                                    'text-muted-foreground mt-1 flex gap-2 text-sm',
                                    isPersonal || points.length === 1
                                        ? 'justify-around'
                                        : 'justify-between',
                                )}
                                aria-hidden='true'
                            >
                                {points.map((point) => (
                                    <span key={point.month}>{shortMonth(point.month)}</span>
                                ))}
                            </div>
                            {isPersonal && (
                                <figcaption className='text-muted-foreground mt-4 text-sm leading-6'>
                                    Before debt and tax payments.
                                </figcaption>
                            )}
                            {hasBillPlan && (
                                <figcaption className='text-muted-foreground mt-4 text-sm leading-6'>
                                    Bill payments count toward the month they cover. One-off
                                    expenses follow the transaction date.
                                </figcaption>
                            )}
                            <ul className='sr-only'>
                                {points.map((point) => (
                                    <li key={point.month}>
                                        {formatMonth(point.month, data.workspace.locale)}:{' '}
                                        {hasBillPlan
                                            ? `bills paid ${money(point.billsPaid ?? 0)}, recurring bill plan ${money(point.budget)}, one-off expenses ${money(point.oneOff ?? 0)}`
                                            : `spending ${money(point.spending)}, ${isPersonal ? `income ${money(point.income)}` : `budget ${money(point.budget)}`}`}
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
