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

import type { useDebtPlan } from '../hooks/use-debt-plan';

interface Props {
    planState: ReturnType<typeof useDebtPlan>;
    onSchedule: React.MouseEventHandler<HTMLButtonElement>;
}

export function PayoffChart({ planState, onSchedule }: Props) {
    const { plan, total, money, budget, payoff, projection, monthLabel } = planState;
    const ready = projection?.status === 'paid-off';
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
                    Projected balance after each payment, starting in {monthLabel(1)}.
                </CardDescription>
            </CardHeader>
            <CardContent className='flex flex-col gap-7'>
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
                                    Swipe to explore.
                                </span>
                                <span className='[@media(hover:none)]:hidden'>
                                    Hover or use arrow keys to explore.
                                </span>
                            </figcaption>
                        </figure>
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
                <Button
                    size='sm'
                    variant='outline'
                    className='pointer-coarse:min-h-11'
                    disabled={!ready}
                    aria-haspopup='dialog'
                    onClick={onSchedule}
                >
                    View monthly schedule
                </Button>
            </CardFooter>
        </Card>
    );
}
