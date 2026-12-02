import { useState } from 'react';

import { Button } from '@kivo/ui/primitive/button';
import { CalendarDaysIcon } from '@kivo/ui/icons/symbols';
import {
    Card,
    CardTitle,
    CardHeader,
    CardAction,
    CardContent,
    CardDescription,
} from '@kivo/ui/primitive/card';

import type { DashboardData } from '../../../helpers/finance';
import { formatMoney, formatMonth } from '../../../helpers/finance';
import { DebtPaymentBadge } from '../../debts/components/debt-payment-badge';
import {
    debtMonth,
    projectDebt,
    paymentStatus,
    nextUnpaidDebtMonth,
} from '../../debts/helpers/debt';

export function DebtOverview({ data, onView }: { data: DashboardData; onView: () => void }) {
    const [currentMonth] = useState(() => new Date().toISOString().slice(0, 7));
    const { asOf, debtPlan, workspace } = data;
    const active = data.debts.filter((debt) => debt.balanceMinor > 0);
    const total = active.reduce((sum, debt) => sum + debt.balanceMinor, 0);
    const projection = total > 0 ? projectDebt(data.debts, debtPlan) : null;
    const months = projection?.status === 'paid-off' ? projection.months : [];
    const next = nextUnpaidDebtMonth(months, asOf, debtPlan);
    const nextMonth = next ? debtMonth(asOf, next.month) : undefined;
    const payoffMonth = months.length ? debtMonth(asOf, months.length) : undefined;
    const settled =
        (!nextMonth || nextMonth > currentMonth) &&
        months.some(({ month }) => debtMonth(asOf, month) === currentMonth);
    const money = (amount: number) => formatMoney(amount, workspace);
    const monthLabel = (month: string) => formatMonth(month, workspace.locale);

    return (
        <section aria-label='Debts'>
            <Card size='sm' variant='outline'>
                <CardHeader>
                    <CardTitle as='h2'>Debts</CardTitle>
                    <CardDescription>
                        {active.length > 0
                            ? `Across ${active.length} active ${active.length === 1 ? 'debt' : 'debts'}`
                            : 'No outstanding debts'}
                    </CardDescription>
                    <CardAction className='-mt-1.5 -mr-3'>
                        <Button variant='ghost' onClick={onView}>
                            View debts
                        </Button>
                    </CardAction>
                </CardHeader>
                <CardContent className='flex flex-col gap-4'>
                    <div>
                        <p className='text-muted-foreground text-sm'>Recorded balance</p>
                        <p className='font-heading text-3xl font-semibold tracking-tight tabular-nums'>
                            {money(total)}
                        </p>
                    </div>
                    {settled && (
                        <div className='border-primary/20 bg-primary/8 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2'>
                            <p className='text-primary font-medium'>All settled for the month</p>
                            <DebtPaymentBadge status='paid' />
                        </div>
                    )}
                    {next && nextMonth && (
                        <div className='bg-muted flex flex-col gap-2 rounded-lg px-3 py-2.5'>
                            <div className='flex flex-wrap items-center justify-between gap-2'>
                                <p className='flex items-center gap-1.5 font-medium'>
                                    <CalendarDaysIcon
                                        className='text-muted-foreground size-4'
                                        aria-hidden='true'
                                    />
                                    {monthLabel(nextMonth)}
                                </p>
                                <DebtPaymentBadge
                                    status={paymentStatus(nextMonth, currentMonth, false)}
                                />
                            </div>
                            <div className='flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1'>
                                <p className='text-muted-foreground text-xs'>
                                    {next.payments.length} unpaid{' '}
                                    {next.payments.length === 1 ? 'payment' : 'payments'}
                                </p>
                                <p className='font-heading text-lg font-semibold tabular-nums'>
                                    {money(next.paymentMinor)}
                                </p>
                            </div>
                        </div>
                    )}
                    {payoffMonth ? (
                        <dl className='flex flex-wrap justify-between gap-x-3 gap-y-2 text-xs tabular-nums [&>div]:flex [&>div]:flex-wrap [&>div]:gap-x-1.5'>
                            <div>
                                <dt className='text-muted-foreground'>Estimated payoff</dt>
                                <dd className='font-medium'>{monthLabel(payoffMonth)}</dd>
                            </div>
                            <div>
                                <dt className='text-muted-foreground'>Plan budget</dt>
                                <dd className='font-medium'>
                                    {money(debtPlan.monthlyBudgetMinor)}/mo
                                </dd>
                            </div>
                        </dl>
                    ) : total > 0 ? (
                        <p className='text-muted-foreground'>
                            Adjust your payoff plan to see payment and payoff estimates.
                        </p>
                    ) : null}
                </CardContent>
            </Card>
        </section>
    );
}
