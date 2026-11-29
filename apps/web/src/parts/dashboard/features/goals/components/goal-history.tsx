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

import { formatMoney, formatMonth } from '../../../helpers/finance';
import type { Goal, DashboardData } from '../../../helpers/finance';

interface Props {
    goal: Goal;
    workspace: DashboardData['workspace'];
}

export function GoalHistory({ goal, workspace }: Props) {
    const points = goal.history?.toSorted((a, b) => a.month.localeCompare(b.month)) ?? [];
    const config = { savedMinor: { label: 'Marked saved', color: 'var(--chart-1)' } };
    const shortMonth = (value: string) =>
        new Intl.DateTimeFormat(workspace.locale, { month: 'short', timeZone: 'UTC' }).format(
            new Date(`${value}-01T12:00:00Z`),
        );
    const formatTooltip = (value: unknown) => (
        <>
            <span className='text-muted-foreground'>Marked saved</span>
            <span className='ml-auto font-medium tabular-nums'>
                {typeof value === 'number' ? formatMoney(value, workspace) : 'Not recorded'}
            </span>
        </>
    );
    const formatLabel = (value: unknown) =>
        typeof value === 'string' ? formatMonth(value, workspace.locale) : '';

    if (points.length === 0)
        return (
            <p className='text-muted-foreground text-sm'>
                Goal history will appear when monthly savings are recorded.
            </p>
        );

    return (
        <figure aria-label={`Monthly savings for ${goal.name}`} className='mt-2'>
            <ChartContainer config={config} className='h-40 w-full'>
                <AreaChart
                    accessibilityLayer
                    aria-label='Goal savings history'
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
                    <Area
                        type='linear'
                        dataKey='savedMinor'
                        stroke='var(--color-savedMinor)'
                        fill='var(--color-savedMinor)'
                        fillOpacity={0.1}
                        strokeWidth={2.5}
                        isAnimationActive={false}
                    />
                </AreaChart>
            </ChartContainer>
            <div
                aria-hidden='true'
                className='text-muted-foreground mt-1 flex justify-between gap-2 text-sm'
            >
                {points.map((point) => (
                    <span key={point.month}>{shortMonth(point.month)}</span>
                ))}
            </div>
            <figcaption className='sr-only'>
                Monthly savings, separate from household spending.
            </figcaption>
            <ul className='sr-only'>
                {points.map((point) => (
                    <li key={point.month}>
                        {formatMonth(point.month, workspace.locale)}:{' '}
                        {formatMoney(point.savedMinor, workspace)} marked saved.
                    </li>
                ))}
            </ul>
        </figure>
    );
}
