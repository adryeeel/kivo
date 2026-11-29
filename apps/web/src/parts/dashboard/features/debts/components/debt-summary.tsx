import type { useDebtPlan } from '../hooks/use-debt-plan';

interface Props {
    planState: ReturnType<typeof useDebtPlan>;
}

export function DebtSummary({ planState }: Props) {
    const { total, money, active, payoff, projection } = planState;
    const ready = projection?.status === 'paid-off';

    return (
        <dl className='bg-card grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-x-6 gap-y-5 rounded-xl border p-5 lg:grid-cols-3'>
            <div className='flex flex-col gap-2'>
                <dt className='text-muted-foreground text-sm'>Total outstanding</dt>
                <dd className='font-heading text-2xl font-semibold tracking-tight tabular-nums'>
                    {money(total)}
                </dd>
                <dd className='text-muted-foreground text-sm'>{active.length} active debts</dd>
            </div>
            <div className='flex flex-col gap-2'>
                <dt className='text-muted-foreground text-sm'>Estimated debt-free</dt>
                <dd className='font-heading text-2xl font-semibold tracking-tight'>{payoff}</dd>
                <dd className='text-muted-foreground text-sm'>
                    {ready
                        ? `${projection.months.length} monthly payments`
                        : 'A payoff date needs a workable plan'}
                </dd>
            </div>
            <div className='col-span-full flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 border-t pt-4 sm:col-span-1 sm:flex-col sm:items-start sm:justify-start sm:gap-2 sm:border-0 sm:pt-0'>
                <dt className='text-muted-foreground text-sm'>Interest ahead</dt>
                <dd className='font-heading text-2xl font-semibold tracking-tight tabular-nums'>
                    {ready ? money(projection.totalInterestMinor) : '—'}
                </dd>
                <dd className='text-muted-foreground text-sm'>Fees excluded</dd>
            </div>
        </dl>
    );
}
