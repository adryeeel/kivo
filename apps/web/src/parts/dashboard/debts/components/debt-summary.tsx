import type { useDebtPlan } from '@dashboard/debts/hooks/use-debt-plan';

interface Props {
    planState: ReturnType<typeof useDebtPlan>;
}

export function DebtSummary({ planState }: Props) {
    const { total, money, ready, active, payoff, projection, nextUnpaid, monthLabel } = planState;
    const details = [
        {
            label: 'Estimated payoff',
            value: total > 0 ? payoff : '—',
            note: ready && projection && `${projection.months.length} monthly payments`,
        },
        {
            label: 'Next unpaid payment',
            note: nextUnpaid && monthLabel(nextUnpaid.month),
            value: nextUnpaid ? money(nextUnpaid.paymentMinor) : '—',
        },
        {
            label: 'Estimated interest',
            value: ready && projection ? money(projection.totalInterestMinor) : '—',
        },
    ];

    return (
        <section
            aria-label='Debt summary'
            className='bg-card from-primary/8 grid min-w-0 gap-4 rounded-xl border bg-linear-to-r to-transparent to-65% p-4 shadow-xs sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] lg:gap-6'
        >
            <dl className='flex min-w-0 flex-col gap-1'>
                <dt className='text-muted-foreground text-sm'>Total outstanding</dt>
                <dd className='font-heading text-3xl font-semibold tracking-tight wrap-anywhere tabular-nums'>
                    {money(total)}
                </dd>
                <dd className='text-muted-foreground text-sm'>
                    {active.length} active {active.length === 1 ? 'debt' : 'debts'}
                </dd>
            </dl>
            <dl className='grid min-w-0 grid-cols-2 gap-x-3 gap-y-4 border-t pt-4 sm:grid-cols-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5'>
                {details.map(({ note, label, value }) => (
                    <div key={label} className='flex min-w-0 flex-col gap-1'>
                        <dt className='text-muted-foreground text-sm'>{label}</dt>
                        <dd className='font-heading text-lg leading-tight font-semibold wrap-anywhere tabular-nums'>
                            {value}
                        </dd>
                        {note && <dd className='text-muted-foreground text-xs'>{note}</dd>}
                    </div>
                ))}
            </dl>
        </section>
    );
}
