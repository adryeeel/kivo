interface Metric {
    label: string;
    value: string;
}

export function OverviewMetrics({ metrics }: { metrics: [Metric, Metric] }) {
    return (
        <dl className='divide-border grid grid-cols-2 divide-x tabular-nums'>
            {metrics.map(({ label, value }) => (
                <div key={label} className='flex min-w-0 flex-col gap-0.5 first:pr-3 last:pl-3'>
                    <dt className='text-muted-foreground text-xs'>{label}</dt>
                    <dd className='font-heading text-sm font-semibold wrap-anywhere'>{value}</dd>
                </div>
            ))}
        </dl>
    );
}
