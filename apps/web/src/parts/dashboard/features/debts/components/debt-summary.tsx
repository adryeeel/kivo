import type { useDebtPlan } from '../hooks/use-debt-plan';

interface Props {
    planState: ReturnType<typeof useDebtPlan>;
}

export function DebtSummary({ planState }: Props) {
    const { total, money, active, payoff, projection, firstMonth, monthLabel } = planState;
    const ready = projection?.status === 'paid-off';

    return (
        <section
            aria-label='Debt summary'
            className='bg-card grid min-w-0 gap-4 rounded-xl border p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] lg:gap-6'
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
                <div className='flex min-w-0 flex-col gap-1'>
                    <dt className='text-muted-foreground text-sm'>Estimated payoff</dt>
                    <dd className='font-heading text-lg leading-tight font-semibold wrap-anywhere'>
                        {payoff}
                    </dd>
                    {ready && (
                        <dd className='text-muted-foreground text-xs'>
                            {projection.months.length} monthly payments
                        </dd>
                    )}
                </div>
                <div className='flex min-w-0 flex-col gap-1'>
                    <dt className='text-muted-foreground text-sm'>Next planned payment</dt>
                    <dd className='font-heading text-lg leading-tight font-semibold wrap-anywhere tabular-nums'>
                        {ready && firstMonth ? money(firstMonth.paymentMinor) : '—'}
                    </dd>
                    {ready && firstMonth && (
                        <dd className='text-muted-foreground text-xs'>
                            {monthLabel(firstMonth.month)}
                        </dd>
                    )}
                </div>
                <div className='flex min-w-0 flex-col gap-1'>
                    <dt className='text-muted-foreground text-sm'>Estimated interest</dt>
                    <dd className='font-heading text-lg leading-tight font-semibold wrap-anywhere tabular-nums'>
                        {ready ? money(projection.totalInterestMinor) : '—'}
                    </dd>
                </div>
            </dl>
        </section>
    );
}
