import { cn } from '@kivo/ui/lib/utils';
import { Badge } from '@kivo/ui/primitive/badge';
import { TrendingUpIcon, TrendingDownIcon } from '@kivo/ui/icons/symbols';

interface Props {
    current: number;
    previous: number;
    inverse?: boolean;
    comparisonPeriod: string;
    formatDifference?: (amount: number) => string;
}

export function SpendingChangeBadge({
    current,
    inverse,
    previous,
    comparisonPeriod,
    formatDifference,
}: Props) {
    if (!formatDifference && previous <= 0) return null;

    const difference = current - previous;
    const change = formatDifference
        ? difference
        : Number(((difference / previous) * 100).toFixed(1));
    const label = formatDifference
        ? formatDifference(Math.abs(change))
        : `${Math.abs(change).toFixed(1)}%`;
    const Trend = change > 0 ? TrendingUpIcon : change < 0 ? TrendingDownIcon : null;
    const comparison = change > 0 ? 'higher' : change < 0 ? 'lower' : 'change';

    return (
        <Badge
            variant={change > 0 ? 'destructive' : 'secondary'}
            className={cn(
                'h-6 tabular-nums',
                change < 0 && 'bg-primary/10 text-primary',
                inverse &&
                    (change > 0 ? 'bg-rose-100 text-rose-900' : 'bg-emerald-100 text-emerald-900'),
            )}
        >
            {Trend && <Trend aria-hidden='true' />}
            {label}
            <span className='sr-only'>
                {' '}
                {comparison} compared with {comparisonPeriod}
            </span>
        </Badge>
    );
}
