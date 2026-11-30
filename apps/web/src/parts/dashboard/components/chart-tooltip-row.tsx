interface Props {
    label: string | undefined;
    value: string;
}

export function ChartTooltipRow({ label, value }: Props) {
    return (
        <>
            <span className='text-muted-foreground'>{label}</span>
            <span className='ml-auto font-medium tabular-nums'>{value}</span>
        </>
    );
}
