import { formatMoney } from '@dashboard/utils/money';
import { formatMonth } from '@dashboard/utils/month';
import type { DashboardData, HouseholdShares } from '@dashboard/model';
import { getOverviewHistory } from '@dashboard/overview/helpers/get-overview-history';

import { ChartTooltipRow } from '@kivo/ui/internal/chart';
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

import { ExpenseHistory } from './expense-history';

interface Props {
    data: DashboardData;
    shares: HouseholdShares;
    month: string;
}

export function MonthlyActivity({ data, month, shares }: Props) {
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
    if (!isPersonal) return <ExpenseHistory key={month} points={points} workspace={workspace} />;
    const config = {
        income: { color: 'var(--chart-1)', label: 'Income after withholding' },
        spending: { color: 'var(--chart-2)', label: 'Private + family share' },
    };
    return (
        <Card size='sm' variant='outline'>
            <CardHeader>
                <CardTitle as='h2'>Income & spending</CardTitle>
                <CardDescription>
                    After withholding, with your family share included in spending.
                </CardDescription>
            </CardHeader>
            <CardContent className='flex min-w-0 flex-col gap-5'>
                {selected ? (
                    <>
                        <div className='flex flex-col gap-1.5'>
                            <p className='text-muted-foreground'>Income less spending</p>
                            <p className='font-heading text-3xl font-semibold tracking-tight tabular-nums'>
                                {money((selected.income ?? 0) - selected.spending)}
                            </p>
                        </div>
                        <figure
                            className='mx-auto w-full max-w-md'
                            aria-label='Monthly income and spending'
                        >
                            <div className='text-muted-foreground mb-2 flex gap-4 text-sm'>
                                <span className='inline-flex items-center gap-2'>
                                    <span className='bg-chart-2 size-2 rounded-sm' />
                                    Spending
                                </span>
                                <span className='inline-flex items-center gap-2'>
                                    <span className='bg-chart-1 size-2 rounded-sm' />
                                    Income
                                </span>
                            </div>
                            <ChartContainer
                                config={config}
                                className='h-52 w-full min-w-0 [touch-action:pan-y_pinch-zoom]'
                            >
                                <BarChart
                                    accessibilityLayer
                                    aria-label='Income and spending history'
                                    data={points}
                                    barGap={2}
                                    barCategoryGap='12%'
                                    margin={{ top: 8, left: 4, right: 4, bottom: 0 }}
                                >
                                    <CartesianGrid vertical={false} strokeDasharray='3 5' />
                                    <XAxis
                                        dataKey='month'
                                        tickFormatter={shortMonth}
                                        tickLine={false}
                                        axisLine={false}
                                        tickMargin={8}
                                    />
                                    <YAxis hide domain={[0, 'auto']} />
                                    <ChartTooltip
                                        isAnimationActive={false}
                                        content={
                                            <ChartTooltipContent
                                                formatter={(value, name) => (
                                                    <ChartTooltipRow
                                                        label={
                                                            config[name as keyof typeof config]
                                                                ?.label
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
                                </BarChart>
                            </ChartContainer>
                            <figcaption className='text-muted-foreground mt-2 text-sm leading-6'>
                                Before debt and tax payments.
                            </figcaption>
                            <ul className='sr-only'>
                                {points.map((point) => (
                                    <li key={point.month}>
                                        {formatLabel(point.month)}: spending {money(point.spending)}
                                        , income {money(point.income ?? 0)}.
                                    </li>
                                ))}
                            </ul>
                        </figure>
                    </>
                ) : (
                    <p className='text-muted-foreground'>No recorded history for this period.</p>
                )}
            </CardContent>
        </Card>
    );
}
