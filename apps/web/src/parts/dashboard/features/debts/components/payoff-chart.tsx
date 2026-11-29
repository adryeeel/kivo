import { Button } from '@kivo/ui/primitive/button';
import { Empty, EmptyTitle, EmptyHeader, EmptyDescription } from '@kivo/ui/primitive/empty';
import {
    Card,
    CardTitle,
    CardHeader,
    CardFooter,
    CardContent,
    CardDescription,
} from '@kivo/ui/primitive/card';
import {
    Area,
    XAxis,
    YAxis,
    AreaChart,
    ChartTooltip,
    ChartContainer,
    ChartTooltipContent,
} from '@kivo/ui/primitive/chart';

import { formatMonth } from '../../../helpers/finance';
import type { useDebtPlan } from '../hooks/use-debt-plan';
import type { DashboardData } from '../../../helpers/finance';

interface Props {
    data: DashboardData;
    planState: ReturnType<typeof useDebtPlan>;
    onSchedule: () => void;
    onAssumptions: () => void;
}

export function PayoffChart({ data, planState, onSchedule, onAssumptions }: Props) {
    const {
        plan,
        total,
        money,
        budget,
        payoff,
        projection,
        monthLabel,
        firstMonth,
        setSchedulePage,
    } = planState;
    const ready = projection?.status === 'paid-off';
    const openSchedule = () => {
        setSchedulePage(0);
        onSchedule();
    };
    const formatTooltip = (value: unknown) => (
        <>
            <span className='text-muted-foreground'>Remaining debt</span>
            <span className='ml-auto font-medium tabular-nums'>{money(Number(value))}</span>
        </>
    );

    return (
        <Card size='sm' variant='outline' className='xl:col-start-1 xl:row-start-1'>
            <CardHeader>
                <CardTitle>
                    <h2>Your path to zero</h2>
                </CardTitle>
                <CardDescription>
                    Fixed rates from {formatMonth(data.asOf.slice(0, 7), data.workspace.locale)}.
                    First payment: {monthLabel(1)}.
                </CardDescription>
            </CardHeader>
            <CardContent className='flex flex-col gap-5'>
                {ready ? (
                    <>
                        <figure aria-label='Estimated debt balance after each payment'>
                            <ChartContainer
                                key={`${budget}-${plan.strategy}`}
                                config={{
                                    remaining: {
                                        label: 'Remaining debt',
                                        color: 'var(--primary)',
                                    },
                                }}
                                className='h-40 w-full sm:h-48'
                            >
                                <AreaChart
                                    accessibilityLayer
                                    aria-label='Debt payoff'
                                    data={[
                                        { label: 'Now', remaining: total },
                                        ...projection.months.map((item) => ({
                                            remaining: item.balanceMinor,
                                            label: monthLabel(item.month),
                                        })),
                                    ]}
                                    margin={{
                                        top: 8,
                                        left: 8,
                                        right: 8,
                                        bottom: 8,
                                    }}
                                    style={{ touchAction: 'pan-y pinch-zoom' }}
                                >
                                    <XAxis dataKey='label' hide />
                                    <YAxis hide domain={[0, 'auto']} />
                                    <ChartTooltip
                                        isAnimationActive={false}
                                        content={<ChartTooltipContent formatter={formatTooltip} />}
                                    />
                                    <Area
                                        type='linear'
                                        dataKey='remaining'
                                        stroke='var(--color-remaining)'
                                        strokeWidth={2}
                                        fill='var(--color-remaining)'
                                        fillOpacity={0.1}
                                        isAnimationActive={false}
                                    />
                                </AreaChart>
                            </ChartContainer>
                            <div
                                aria-hidden='true'
                                className='text-muted-foreground mt-1 flex flex-wrap justify-between gap-2 text-sm'
                            >
                                <span>Now</span>
                                <span>{payoff}</span>
                            </div>
                            <figcaption className='text-muted-foreground mt-3 text-sm'>
                                <span className='hidden [@media(hover:none)]:inline'>
                                    Swipe across to explore.
                                </span>
                                <span className='[@media(hover:none)]:hidden'>
                                    Hover to explore. Use arrow keys when focused.
                                </span>
                            </figcaption>
                        </figure>
                        <dl className='grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-4 border-t pt-4'>
                            <div className='flex flex-col gap-1.5'>
                                <dt className='text-muted-foreground text-sm'>Next principal</dt>
                                <dd className='font-medium tabular-nums'>
                                    {money(firstMonth!.paymentMinor - firstMonth!.interestMinor)}
                                </dd>
                            </div>
                            <div className='flex flex-col gap-1.5'>
                                <dt className='text-muted-foreground text-sm'>Next interest</dt>
                                <dd className='font-medium tabular-nums'>
                                    {money(firstMonth!.interestMinor)}
                                </dd>
                            </div>
                            <div className='flex flex-col gap-1.5'>
                                <dt className='text-muted-foreground text-sm'>
                                    Estimated total paid
                                </dt>
                                <dd className='font-medium tabular-nums'>
                                    {money(projection.totalPaidMinor)}
                                </dd>
                            </div>
                        </dl>
                    </>
                ) : (
                    <Empty>
                        <EmptyHeader>
                            <EmptyTitle>Let’s make the numbers work</EmptyTitle>
                            <EmptyDescription>
                                Adjust your monthly amount to see a payoff date and repayment
                                schedule.
                            </EmptyDescription>
                        </EmptyHeader>
                    </Empty>
                )}
            </CardContent>
            <CardFooter className='flex flex-wrap gap-2'>
                <Button size='sm' variant='outline' disabled={!ready} onClick={openSchedule}>
                    View monthly schedule
                </Button>
                <Button size='sm' variant='ghost' onClick={onAssumptions}>
                    How estimates work
                </Button>
            </CardFooter>
        </Card>
    );
}
